from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query
from slugify import slugify

from app.api.deps import (
    CurrentUser,
    ModeratorUser,
    OptionalCurrentUser,
    get_articles_service,
)
from app.crud.crud_article import ArticleChangedError, ArticlesRepository
from app.models.article import Article
from app.schemas.articles import (
    ModerateArticleRequest,
    MultipleArticlesResponse,
    NewArticleRequest,
    SingleArticleResponse,
    UpdateArticleRequest,
)

router = APIRouter()

max_limit: int = 20


async def get_article_from_slug(
    slug: str,
    articles: ArticlesRepository,
    *,
    published: bool = True,
) -> Article:
    db_article = await articles.get_by_slug(slug=slug, published=published)
    if not db_article:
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
    summary="Create an article draft",
    description="Create an article for moderation. Auth is required",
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


@router.get(
    "/{slug}",
    operation_id="GetArticle",
    summary="Get an article",
    description="Get a published article by an author who is not banned. Auth is optional",
    response_model=SingleArticleResponse,
)
async def get(
    current_user: OptionalCurrentUser,
    slug: Annotated[str, Path(title="Slug of the article to get")],
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await get_article_from_slug(slug, articles)
    return SingleArticleResponse(article=article.schema(current_user))


@router.get("/moderation/drafts", operation_id="GetModerationDrafts", summary="List drafts for moderation")
async def moderation_drafts(
    current_user: ModeratorUser,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
    limit: Annotated[int, Query(ge=1, le=max_limit)] = max_limit,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> MultipleArticlesResponse:
    result, count = await articles.get_drafts(limit, offset)
    return MultipleArticlesResponse(
        articles=[article.schema(current_user) for article in result], articles_count=count
    )


@router.get("/{slug}/draft", operation_id="GetOwnDraft", summary="Get the author's article for editing")
async def get_draft(
    current_user: CurrentUser,
    slug: str,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await get_article_from_slug(slug, articles, published=False)
    if article.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="No article found")
    return SingleArticleResponse(article=article.schema(current_user))


@router.get("/{slug}/moderation", operation_id="GetArticleForModeration", summary="Read an article for moderation")
async def get_for_moderation(
    current_user: ModeratorUser,
    slug: str,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await get_article_from_slug(slug, articles, published=False)
    return SingleArticleResponse(article=article.schema(current_user))


@router.patch("/{slug}/moderation", operation_id="ModerateArticle", summary="Change article publication status")
async def moderate(
    current_user: ModeratorUser,
    slug: str,
    moderation: ModerateArticleRequest,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await get_article_from_slug(slug, articles, published=False)
    try:
        article = await articles.moderate(id=article.id, obj_in=moderation.article)
    except ArticleChangedError as error:
        raise HTTPException(status_code=409, detail="The article changed. Review the latest draft.") from error
    if article is None:
        raise HTTPException(status_code=404, detail="No article found")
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
    article = await get_article_from_slug(slug, articles, published=False)

    if article.author_id != current_user.id:
        raise HTTPException(status_code=400, detail="You are not the author of this article")
    article = await articles.update(id=article.id, obj_in=update_article.article)
    if article is None:
        raise HTTPException(status_code=404, detail="No article found")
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
    article = await get_article_from_slug(slug, articles, published=False)

    if article.author_id != current_user.id:
        raise HTTPException(status_code=400, detail="You are not the author of this article")
    await articles.delete(db_obj=article)
