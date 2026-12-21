from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import ModeratorUser, get_users_service
from app.crud.crud_user import UsersRepository
from app.models.user import User
from app.schemas.users import (
    BanResponse,
    LoginUserRequest,
    ModerationUser,
    ModerationUsersResponse,
    NewUserRequest,
    UserResponse,
    UserRole,
)

router = APIRouter()


@router.get("", operation_id="GetModerationUsers", summary="List users for moderation")
async def list_users(
    current_user: ModeratorUser,
    users: Annotated[UsersRepository, Depends(get_users_service)],
) -> ModerationUsersResponse:
    return ModerationUsersResponse(users=[
        ModerationUser(username=user.name, email=user.email, role=user.role, is_banned=user.is_banned)
        for user in await users.get_list()
    ])


@router.post(
    "",
    operation_id="CreateUser",
    summary="Register a new user",
    description="Register a new user",
    response_model=UserResponse,
)
async def register(
    new_user: NewUserRequest,
    users: Annotated[UsersRepository, Depends(get_users_service)],
) -> UserResponse:
    db_user = await users.get_by_email(email=new_user.user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    db_user = await users.create(obj_in=new_user.user)
    return UserResponse(user=db_user.schema())


@router.post(
    "/login",
    operation_id="Login",
    summary="Existing user login",
    description="Login for existing user",
    response_model=UserResponse,
)
async def login(
    user_credentials: LoginUserRequest,
    users: Annotated[UsersRepository, Depends(get_users_service)],
) -> UserResponse:
    db_user = await users.authenticate(email=user_credentials.user.email, password=user_credentials.user.password)
    if not db_user:
        raise HTTPException(status_code=400, detail="Bad credentials")
    if db_user.is_banned:
        raise HTTPException(status_code=403, detail="Account is banned")
    return UserResponse(user=db_user.schema())


async def _change_ban(
    email: str, current_user: User, users: UsersRepository, *, is_banned: bool
) -> BanResponse:
    user = await users.get_by_email(email=email, for_update=True)
    if user is None:
        raise HTTPException(status_code=404, detail="No user found")
    if user.id == current_user.id or (current_user.role == UserRole.MODERATOR and user.role != UserRole.AUTHOR):
        raise HTTPException(status_code=403, detail="You cannot change this user's ban status")
    await users.set_ban(user=user, is_banned=is_banned)
    return BanResponse(message="User banned" if is_banned else "User unbanned")


@router.patch("/{email}/ban", operation_id="BanUser", summary="Ban a user")
async def ban(
    current_user: ModeratorUser,
    email: str,
    users: Annotated[UsersRepository, Depends(get_users_service)],
) -> BanResponse:
    return await _change_ban(email, current_user, users, is_banned=True)


@router.patch("/{email}/unban", operation_id="UnbanUser", summary="Unban a user")
async def unban(
    current_user: ModeratorUser,
    email: str,
    users: Annotated[UsersRepository, Depends(get_users_service)],
) -> BanResponse:
    return await _change_ban(email, current_user, users, is_banned=False)
