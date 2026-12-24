"""Assign an application role to an existing account from the server console."""
import argparse
import asyncio

from sqlalchemy import update

from app.db.session import SessionLocal
from app.models.user import User
from app.models.comment import Comment  # noqa: F401
from app.models.tag import Tag  # noqa: F401


async def assign(email: str, role: str) -> None:
    async with SessionLocal.begin() as db:
        result = await db.execute(update(User).where(User.email == email).values(role=role).returning(User.id))
        if result.scalar_one_or_none() is None:
            raise SystemExit("No account found for that email")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("email")
    parser.add_argument("role", choices=["author", "moderator", "superadmin"])
    args = parser.parse_args()
    asyncio.run(assign(args.email, args.role))
