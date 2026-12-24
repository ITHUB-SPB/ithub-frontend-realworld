from fastapi import APIRouter
from sqlalchemy import select

from app.db.session import SessionLocalRo
from app.models.tag import Tag
from app.models.article import Article
from app.models.user import User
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
        tags = await db.scalars(select(Tag).where(
            Tag.articles.any(Article.is_published.is_(True) & Article.author.has(User.is_banned.is_(False)))
        ).order_by(Tag.name))
        return TagsResponse(tags=[tag.name for tag in tags])
