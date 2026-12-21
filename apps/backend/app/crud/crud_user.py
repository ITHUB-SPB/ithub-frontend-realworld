from collections.abc import Sequence

from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.core.security import get_password_hash, verify_password
from app.models.user import User, follower_user
from app.schemas.users import NewUser, UpdateUser


class UsersRepository:
    def __init__(self, db: AsyncSession, dbro: AsyncSession):
        self.db = db
        self.dbro = dbro

    async def get(self, id: int) -> User | None:
        return await self.dbro.scalar(select(User).filter_by(id=id))

    async def get_by_name(self, *, name: str) -> User | None:
        return await self.dbro.scalar(select(User).options(joinedload(User.followers)).filter_by(name=name))

    async def get_by_email(self, *, email: str, for_update: bool = False) -> User | None:
        query = select(User).filter_by(email=email)
        if for_update:
            return await self.db.scalar(query.with_for_update())
        return await self.dbro.scalar(query)

    async def get_list(self) -> Sequence[User]:
        return (await self.dbro.scalars(select(User).order_by(User.name, User.id))).all()

    async def set_ban(self, *, user: User, is_banned: bool) -> None:
        user.is_banned = is_banned
        await self.db.commit()

    async def create(self, *, obj_in: NewUser) -> User:
        db_obj = User(
            name=obj_in.username,
            email=obj_in.email,
            password=get_password_hash(obj_in.password),
        )
        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)
        return db_obj

    async def update(self, *, db_obj: User, obj_in: UpdateUser) -> User | None:
        current = await self.db.get(User, db_obj.id, with_for_update=True)
        if current is None:
            return None
        db_obj = current

        db_obj.name = obj_in.username or db_obj.name
        db_obj.email = obj_in.email or db_obj.email
        if "bio" in obj_in.model_fields_set:
            db_obj.bio = obj_in.bio
        if "image" in obj_in.model_fields_set:
            db_obj.image = obj_in.image
        if obj_in.password is not None:
            db_obj.password = get_password_hash(obj_in.password)

        self.db.add(db_obj)
        await self.db.commit()
        await self.db.refresh(db_obj)

        return db_obj

    async def authenticate(self, *, email: str, password: str) -> User | None:
        user = await self.get_by_email(email=email)
        if not user or not user.password:
            return None
        if not verify_password(password, user.password):
            return None
        return user

    async def follow(self, *, db_obj: User, follower: User, follow: bool = True) -> None:
        if follow:
            await self.db.execute(
                insert(follower_user).values(follower_id=follower.id, following_id=db_obj.id).on_conflict_do_nothing()
            )
        else:
            await self.db.execute(
                delete(follower_user).where(
                    follower_user.c.follower_id == follower.id, follower_user.c.following_id == db_obj.id
                )
            )

        await self.db.commit()
        await self.dbro.refresh(db_obj, ["followers"])
