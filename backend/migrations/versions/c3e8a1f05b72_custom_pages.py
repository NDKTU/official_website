"""custom pages

Revision ID: c3e8a1f05b72
Revises: a7c4e2b19d53
Create Date: 2026-12-10 16:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c3e8a1f05b72'
down_revision: Union[str, None] = 'a7c4e2b19d53'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'custom_pages',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('slug', sa.String(length=120), nullable=False),
        sa.Column('title_uz', sa.String(), nullable=False),
        sa.Column('title_ru', sa.String(), server_default='', nullable=False),
        sa.Column('title_en', sa.String(), server_default='', nullable=False),
        sa.Column('text_uz', sa.String(), server_default='', nullable=False),
        sa.Column('text_ru', sa.String(), server_default='', nullable=False),
        sa.Column('text_en', sa.String(), server_default='', nullable=False),
        sa.Column('photo', sa.String(), nullable=True),
        sa.Column('is_published', sa.Boolean(), server_default='true', nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_custom_pages_slug'), 'custom_pages', ['slug'], unique=True)


def downgrade() -> None:
    op.drop_index(op.f('ix_custom_pages_slug'), table_name='custom_pages')
    op.drop_table('custom_pages')
