import argparse
import asyncio

from sqlalchemy import update

from app.db.session import SessionLocal
from app.models.user import User
from app.schemas.users import UserRole


async def set_role(email: str, role: UserRole) -> None:
    users = User.__table__
    async with SessionLocal.begin() as db:
        id = await db.scalar(update(users).where(users.c.email == email).values(role=role.value).returning(users.c.id))
        if id is None:
            raise SystemExit("No user found with that email")

    print(f"Role set to {role.value} for {email}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Assign a role to an existing Realworld account")
    parser.add_argument("email")
    parser.add_argument("role", choices=list(UserRole), type=UserRole)
    args = parser.parse_args()
    asyncio.run(set_role(args.email, args.role))
