"""Add moderation roles, account bans and publication status."""
import sqlalchemy as sa
from alembic import op

revision = "f63271b440d1"
down_revision = "29b2b20b29d7"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("users", sa.Column("role", sa.String(), nullable=False, server_default="author"))
    op.add_column("users", sa.Column("is_banned", sa.Boolean(), nullable=False, server_default=sa.false()))
    # Preserve the publication status of articles already visible before the migration.
    op.add_column("articles", sa.Column("is_published", sa.Boolean(), nullable=False, server_default=sa.true()))
    op.alter_column("articles", "is_published", server_default=sa.false())


def downgrade():
    op.drop_column("articles", "is_published")
    op.drop_column("users", "is_banned")
    op.drop_column("users", "role")
