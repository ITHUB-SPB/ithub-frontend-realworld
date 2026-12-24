from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query
from slugify import slugify

from app.api.deps import (
    CurrentUser,
    Moderator,
    OptionalCurrentUser,
    get_articles_service,
)
from app.crud.crud_article import ArticlesRepository
from app.models.article import Article
from app.models.user import User
from app.schemas.articles import (
    ModerateArticleRequest,
    MultipleArticlesResponse,
    NewArticleRequest,
    SingleArticleResponse,
    UpdateArticleRequest,
)

router = APIRouter()

max_limit: int = 20


async def _get_article_from_slug(
    slug: str,
    articles: ArticlesRepository,
    viewer: User | None = None,
    *,
    moderation: bool = False,
) -> Article:
    db_article = await articles.get_by_slug(slug=slug)
    if not db_article or db_article.author.is_banned or (
        not db_article.is_published and not moderation and (not viewer or viewer.id != db_article.author_id)
    ):
        raise HTTPException(status_code=404, detail="No article found")
    return db_article


@router.get(
    "",
    operation_id="GetArticles",
    summary="Get recent articles globally",
    description="Get most recent articles globally. Use query parameters to filter results. Auth is optional",
    response_model=MultipleArticlesResponse,
)
async def get_list(
    current_user: OptionalCurrentUser,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
    limit: Annotated[int, Query(title="Limit number of articles returned (default is 20)")] = max_limit,
    offset: Annotated[int, Query(title="Offset/skip number of articles (default is 0)")] = 0,
    author: Annotated[str | None, Query(title="Filter by author (username)")] = None,
    tag: Annotated[str | None, Query(title="Filter by tag")] = None,
    favorited: Annotated[str | None, Query(title="Filter by favorites of a user (username)")] = None,
) -> MultipleArticlesResponse:
    result, count = await articles.get_list(
        min(limit, max_limit),
        offset,
        published=None if current_user and author == current_user.name and not favorited else True,
        author=author,
        favorited=favorited,
        tag=tag,
    )
    return MultipleArticlesResponse(
        articles=[article.schema(current_user) for article in result],
        articles_count=count,
    )


@router.get(
    "/feed",
    operation_id="GetArticlesFeed",
    summary="Get recent articles from users you follow",
    description="Get most recent articles from users you follow. Use query parameters to limit. Auth is required",
    response_model=MultipleArticlesResponse,
)
async def get_feed(
    current_user: CurrentUser,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
    limit: Annotated[int, Query(title="Limit number of articles returned (default is 20)")] = 20,
    offset: Annotated[int, Query(title="Offset/skip number of articles (default is 0)")] = 0,
) -> MultipleArticlesResponse:
    result, count = await articles.get_feed(min(limit, max_limit), offset, user=current_user)
    return MultipleArticlesResponse(
        articles=[article.schema(current_user) for article in result],
        articles_count=count,
    )


@router.post(
    "",
    operation_id="CreateArticle",
    summary="Create an article",
    description="Create an article. Auth is required",
    response_model=SingleArticleResponse,
)
async def create(
    current_user: CurrentUser,
    new_article: NewArticleRequest,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    existing_article = await articles.get_by_slug(slug=slugify(new_article.article.title))
    if existing_article:
        raise HTTPException(status_code=400, detail="Article with this title already exists")

    article = await articles.create(obj_in=new_article.article, author=current_user)
    return SingleArticleResponse(article=article.schema(current_user))


@router.get("/moderation/drafts", response_model=MultipleArticlesResponse)
async def drafts(
    moderator: Moderator,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
    limit: Annotated[int, Query(ge=1, le=20)] = 10,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> MultipleArticlesResponse:
    items, count = await articles.get_list(limit, offset, published=False)
    return MultipleArticlesResponse(articles=[a.schema(moderator) for a in items], articles_count=count)


@router.get("/{slug}/moderation", response_model=SingleArticleResponse)
async def review(slug: str, moderator: Moderator, articles: Annotated[ArticlesRepository, Depends(get_articles_service)]):
    article = await _get_article_from_slug(slug, articles, moderation=True)
    return SingleArticleResponse(article=article.schema(moderator))


@router.patch("/{slug}/moderation", response_model=SingleArticleResponse)
async def moderate(slug: str, change: ModerateArticleRequest, moderator: Moderator,
                   articles: Annotated[ArticlesRepository, Depends(get_articles_service)]):
    article = await _get_article_from_slug(slug, articles, moderation=True)
    updated = await articles.db.merge(article)
    updated.is_published = change.article.is_published
    await articles.db.commit()
    article = await _get_article_from_slug(slug, articles, moderation=True)
    return SingleArticleResponse(article=article.schema(moderator))


@router.get(
    "/{slug}",
    operation_id="GetArticle",
    summary="Get an article",
    description="Get an article. Auth not required",
    response_model=SingleArticleResponse,
)
async def get(
    current_user: OptionalCurrentUser,
    slug: Annotated[str, Path(title="Slug of the article to get")],
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await _get_article_from_slug(slug, articles, current_user)
    return SingleArticleResponse(article=article.schema(current_user))


@router.put(
    "/{slug}",
    operation_id="UpdateArticle",
    summary="Update an article",
    description="Update an article. Auth is required",
    response_model=SingleArticleResponse,
)
async def update(
    current_user: CurrentUser,
    slug: Annotated[str, Path(title="Slug of the article to update")],
    update_article: UpdateArticleRequest,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await _get_article_from_slug(slug, articles, current_user)

    if article.author != current_user:
        raise HTTPException(status_code=400, detail="You are not the author of this article")
    if update_article.article.title:
        other = await articles.get_by_slug(slug=slugify(update_article.article.title))
        if other and other.id != article.id:
            raise HTTPException(status_code=422, detail="Article with this title already exists")
    article = await articles.update(db_obj=article, obj_in=update_article.article)
    return SingleArticleResponse(article=article.schema(current_user))


@router.delete(
    "/{slug}",
    operation_id="DeleteArticle",
    summary="Delete an article",
    description="Delete an article. Auth is required",
)
async def delete(
    current_user: CurrentUser,
    slug: Annotated[str, Path(title="Slug of the article to delete")],
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> None:
    article = await _get_article_from_slug(slug, articles, current_user)

    if article.author != current_user:
        raise HTTPException(status_code=400, detail="You are not the author of this article")
    await articles.delete(db_obj=article)
