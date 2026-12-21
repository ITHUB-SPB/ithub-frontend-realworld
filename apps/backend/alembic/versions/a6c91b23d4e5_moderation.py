"""Add user roles, bans, and article moderation."""

import sqlalchemy as sa
from alembic import op

revision = "a6c91b23d4e5"
down_revision = "29b2b20b29d7"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("role", sa.String(10), server_default="author", nullable=False))
    op.create_check_constraint("ck_users_role", "users", "role IN ('author', 'moderator', 'superadmin')")
    op.add_column("users", sa.Column("is_banned", sa.Boolean(), server_default=sa.false(), nullable=False))
    # Keep articles that were already public visible after the migration.
    op.add_column("articles", sa.Column("is_published", sa.Boolean(), server_default=sa.true(), nullable=False))
    op.alter_column("articles", "is_published", server_default=sa.false())


def downgrade() -> None:
    op.drop_column("articles", "is_published")
    op.drop_column("users", "is_banned")
    op.drop_constraint("ck_users_role", "users", type_="check")
    op.drop_column("users", "role")
