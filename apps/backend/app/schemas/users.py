from enum import StrEnum

from pydantic import EmailStr, Field

from app.schemas.base import BaseModel


class UserRole(StrEnum):
    AUTHOR = "author"
    MODERATOR = "moderator"
    SUPERADMIN = "superadmin"


class LoginUser(BaseModel):
    email: EmailStr
    password: str


class LoginUserRequest(BaseModel):
    user: LoginUser


class NewUser(BaseModel):
    email: EmailStr
    username: str = Field(min_length=1)
    password: str = Field(min_length=8)


class NewUserRequest(BaseModel):
    user: NewUser


class UpdateUser(BaseModel):
    username: str | None = None
    email: EmailStr | None = None
    bio: str | None = None
    image: str | None = None
    password: str | None = Field(default=None, min_length=8)


class UpdateUserRequest(BaseModel):
    user: UpdateUser


class User(BaseModel):
    username: str
    email: str
    bio: str | None = None
    image: str | None = None
    token: str
    role: UserRole = UserRole.AUTHOR


class UserResponse(BaseModel):
    user: User


class ModerationUser(BaseModel):
    username: str
    email: str
    role: UserRole
    is_banned: bool = Field(alias="is_banned")


class ModerationUsersResponse(BaseModel):
    users: list[ModerationUser]


class BanResponse(BaseModel):
    message: str
