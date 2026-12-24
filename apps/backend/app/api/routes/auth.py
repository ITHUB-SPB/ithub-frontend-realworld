from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import Moderator, get_users_service
from app.models.user import User
from app.crud.crud_user import UsersRepository
from app.schemas.users import LoginUserRequest, NewUserRequest, UserResponse

router = APIRouter()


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

    if await users.get_by_name(name=new_user.user.username):
        raise HTTPException(status_code=422, detail="Username already registered")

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


async def set_banned(email: str, banned: bool, moderator: User, users: UsersRepository) -> None:
    target = await users.get_by_email(email=email)
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.id == moderator.id or (target.role == "superadmin" and moderator.role != "superadmin"):
        raise HTTPException(status_code=403, detail="Cannot change this account")
    target = await users.db.merge(target)
    target.is_banned = banned
    await users.db.commit()


@router.patch("/{email}/ban", status_code=204)
async def ban(email: str, moderator: Moderator, users: Annotated[UsersRepository, Depends(get_users_service)]):
    await set_banned(email, True, moderator, users)


@router.patch("/{email}/unban", status_code=204)
async def unban(email: str, moderator: Moderator, users: Annotated[UsersRepository, Depends(get_users_service)]):
    await set_banned(email, False, moderator, users)
