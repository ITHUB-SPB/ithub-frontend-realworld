from fastapi import APIRouter
from sqlalchemy import and_, select

from app.crud.crud_article import public_article_conditions
from app.db.session import SessionLocalRo
from app.models.tag import Tag
from app.schemas.tags import TagsResponse

router = APIRouter()


@router.get(
    "",
    operation_id="GetTags",
    summary="Get tags",
    description="Get tags. Auth not required",
    response_model=TagsResponse,
)
async def get_list() -> TagsResponse:
    async with SessionLocalRo() as db:
        published = Tag.articles.any(and_(*public_article_conditions()))
        tags = await db.scalars(select(Tag).where(published).order_by(Tag.name))
        return TagsResponse(tags=[tag.name for tag in tags])
