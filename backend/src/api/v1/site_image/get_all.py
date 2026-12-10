from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import SiteImage
from src.models.site_image import SITE_IMAGE_SLOTS

router = APIRouter()


@router.get('/get_site_images')
async def get_site_images(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SiteImage))
    photos = {item.key: item.photo for item in result.scalars().all()}

    # rasm yuklanmagan slotlarda photo=None: sayt o'zining standart rasmini ko'rsatadi
    return [
        dict(key=key, label=label, photo=photos.get(key))
        for key, label in SITE_IMAGE_SLOTS.items()
    ]
