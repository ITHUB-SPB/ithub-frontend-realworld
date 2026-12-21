from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import CurrentUser, get_articles_service, get_users_service
from app.crud.crud_article import ArticlesRepository
from app.crud.crud_user import UsersRepository
from app.schemas.articles import MultipleArticlesResponse
from app.schemas.users import UpdateUserRequest, UserResponse

router = APIRouter()


@router.get(
    "",
    operation_id="GetCurrentUser",
    summary="Get current user",
    description="Gets the currently logged-in user",
    response_model=UserResponse,
)
async def current(
    current_user: CurrentUser,
) -> UserResponse:
    return UserResponse(user=current_user.schema())


@router.get("/drafts", operation_id="GetOwnDrafts", summary="List the current user's drafts")
async def drafts(
    current_user: CurrentUser,
    articles: Annotated[ArticlesRepository, Depends(get_articles_service)],
    limit: Annotated[int, Query(ge=1, le=20)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> MultipleArticlesResponse:
    result, count = await articles.get_drafts(limit, offset, author_id=current_user.id)
    return MultipleArticlesResponse(
        articles=[article.schema(current_user) for article in result], articles_count=count
    )


@router.put(
    "",
    operation_id="UpdateCurrentUser",
    summary="Update current user",
    description="Updated user information for current user",
    response_model=UserResponse,
)
async def update(
    current_user: CurrentUser,
    update_user: UpdateUserRequest,
    users: Annotated[UsersRepository, Depends(get_users_service)],
) -> UserResponse:
    db_user = await users.get_by_email(email=str(update_user.user.email))
    if db_user and db_user != current_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    db_user = await users.update(db_obj=current_user, obj_in=update_user.user)
    if db_user is None:
        raise HTTPException(status_code=404, detail="No user found")
    return UserResponse(user=db_user.schema())
