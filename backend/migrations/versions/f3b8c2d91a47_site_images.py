"""site images

Revision ID: f3b8c2d91a47
Revises: e4a92c6f1d35
Create Date: 2026-12-10 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'f3b8c2d91a47'
down_revision: Union[str, None] = 'e4a92c6f1d35'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'site_images',
        sa.Column('key', sa.String(), nullable=False),
        sa.Column('photo', sa.String(), nullable=False),
        sa.PrimaryKeyConstraint('key'),
    )


def downgrade() -> None:
    op.drop_table('site_images')
