from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path

from app.api.deps import CurrentUser, get_articles_service
from app.api.routes.articles import get_article_from_slug
from app.crud.crud_article import ArticlesRepository
from app.schemas.articles import SingleArticleResponse

router = APIRouter()


@router.post(
    "",
    operation_id="CreateArticleFavorite",
    summary="Favorite an article",
    description="Favorite an article. Auth is required",
    response_model=SingleArticleResponse,
)
async def favorite(
    current_user: CurrentUser,
    slug: Annotated[str, Path(title="Slug of the article that you want to favorite")],
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await get_article_from_slug(slug, articles)
    article = await articles.favorite(db_obj=article, user=current_user)
    if article is None:
        raise HTTPException(status_code=404, detail="No article found")
    return SingleArticleResponse(article=article.schema(current_user))


@router.delete(
    "",
    operation_id="DeleteArticleFavorite",
    summary="Unfavorite an article",
    description="Unfavorite an article. Auth is required",
    response_model=SingleArticleResponse,
)
async def unfavorite(
    current_user: CurrentUser,
    slug: Annotated[str, Path(title="Slug of the article that you want to unfavorite")],
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
) -> SingleArticleResponse:
    article = await get_article_from_slug(slug, articles)
    article = await articles.favorite(db_obj=article, user=current_user, favorite=False)
    if article is None:
        raise HTTPException(status_code=404, detail="No article found")
    return SingleArticleResponse(article=article.schema(current_user))
