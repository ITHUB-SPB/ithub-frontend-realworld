import asyncio
from collections.abc import Sequence
from datetime import datetime

from slugify import slugify
from sqlalchemy import Select, delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from sqlalchemy.sql import ColumnElement
from sqlalchemy.sql.expression import desc

from app.db.session import SessionLocalRo
from app.models.article import Article, article_favorite
from app.models.tag import Tag
from app.models.user import User
from app.schemas.articles import ModerateArticle, NewArticle, UpdateArticle
from app.schemas.base import convert_datetime_to_realworld


def public_article_conditions() -> tuple[ColumnElement[bool], ColumnElement[bool]]:
    return Article.is_published.is_(True), Article.author.has(User.is_banned.is_(False))


def _article_query() -> Select[tuple[Article]]:
    return select(Article).options(
        joinedload(Article.tags),
        joinedload(Article.author).joinedload(User.followers),
        joinedload(Article.favorited_by),
    )


class ArticleChangedError(Exception):
    pass


class ArticlesRepository:
    def __init__(self, db: AsyncSession, dbro: AsyncSession):
        self.db = db
        self.dbro = dbro

    async def get(self, id: int, *, published: bool = False) -> Article | None:
        query = _article_query().where(Article.id == id)
        if published:
            query = query.where(*public_article_conditions())
        return await self.dbro.scalar(query.execution_options(populate_existing=True))

    async def get_by_slug(self, *, slug: str, published: bool = False) -> Article | None:
        query = _article_query().where(Article.slug == slug)
        if published:
            query = query.where(*public_article_conditions())
        return await self.dbro.scalar(query)

    async def get_drafts(
        self, limit: int, offset: int, *, author_id: int | None = None
    ) -> tuple[Sequence[Article], int]:
        query = _article_query().where(Article.is_published.is_(False), Article.author.has(User.is_banned.is_(False)))
        if author_id is not None:
            query = query.where(Article.author_id == author_id)
        return await self.get_paginated_list(limit, offset, query)

    async def get_list(
        self,
        limit: int,
        offset: int,
        *,
        author: str | None = None,
        tag: str | None = None,
        favorited: str | None = None,
    ) -> tuple[Sequence[Article], int]:
        query = _article_query().where(*public_article_conditions())

        if author:
            query = query.filter(Article.author.has(User.name == author))
        if tag:
            query = query.filter(Article.tags.any(Tag.name == tag))
        if favorited:
            query = query.filter(Article.favorited_by.any(User.name == favorited))

        return await self.get_paginated_list(limit, offset, query)

    async def get_feed(self, limit: int, offset: int, *, user: User) -> tuple[Sequence[Article], int]:
        query = _article_query().where(
            *public_article_conditions(),
            Article.author.has(User.followers.any(id=user.id)),
        )

        return await self.get_paginated_list(limit, offset, query)

    async def get_paginated_list(
        self, limit: int, offset: int, query: Select[tuple[Article]]
    ) -> tuple[Sequence[Article], int]:
        query_list = query.order_by(desc(Article.id)).limit(limit).offset(offset)

        async with SessionLocalRo() as db_count:
            query_count = select(func.count()).select_from(query.subquery())

            articles, count = await asyncio.gather(self.dbro.scalars(query_list), db_count.scalar(query_count))

        return articles.unique().all(), count or 0

    async def create(self, *, obj_in: NewArticle, author: User) -> Article:
        db_obj = Article(
            title=obj_in.title,
            description=obj_in.description,
            body=obj_in.body,
            slug=slugify(obj_in.title),
            author_id=author.id,
        )

        for tag in dict.fromkeys(obj_in.tag_list):
            db_obj.tags.append(await self.db.scalar(select(Tag).filter_by(name=tag)) or Tag(name=tag))

        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)

        return await self.get(db_obj.id) or db_obj

    async def _lock_article(self, id: int) -> Article | None:
        return await self.db.scalar(select(Article).where(Article.id == id).with_for_update())

    async def update(self, *, id: int, obj_in: UpdateArticle) -> Article | None:
        db_obj = await self._lock_article(id)
        if db_obj is None:
            return None

        db_obj.title = obj_in.title or db_obj.title
        db_obj.description = obj_in.description or db_obj.description
        db_obj.body = obj_in.body or db_obj.body
        db_obj.is_published = False
        db_obj.updated_at = datetime.now()

        if obj_in.tag_list is not None:
            await self.db.refresh(db_obj, ["tags"])
            tags = []
            for name in dict.fromkeys(obj_in.tag_list):
                tags.append(await self.db.scalar(select(Tag).filter_by(name=name)) or Tag(name=name))
            db_obj.tags = tags

        await self.db.commit()
        return await self.get(id)

    async def moderate(self, *, id: int, obj_in: ModerateArticle) -> Article | None:
        article = await self._lock_article(id)
        if article is None:
            return None
        if obj_in.updated_at is not None and obj_in.updated_at != convert_datetime_to_realworld(article.updated_at):
            raise ArticleChangedError

        article.is_published = obj_in.is_published
        await self.db.commit()
        return await self.get(id)

    async def delete(self, *, db_obj: Article) -> None:
        await self.db.execute(delete(Article).where(Article.id == db_obj.id))
        await self.db.commit()

    async def favorite(self, *, db_obj: Article, user: User, favorite: bool = True) -> Article | None:
        id = await self.db.scalar(
            select(Article.id).where(Article.id == db_obj.id, *public_article_conditions()).with_for_update()
        )
        if id is None:
            return None

        if favorite:
            await self.db.execute(
                insert(article_favorite).values(article_id=id, user_id=user.id).on_conflict_do_nothing()
            )
        else:
            await self.db.execute(
                delete(article_favorite).where(article_favorite.c.article_id == id, article_favorite.c.user_id == user.id)
            )

        await self.db.commit()
        return await self.get(id, published=True)
