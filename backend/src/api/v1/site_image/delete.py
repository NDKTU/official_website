from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import User, SiteImage
from src.models.site_image import SITE_IMAGE_SLOTS
from src.security import get_current_user, has_access

router = APIRouter()


# Yuklangan rasmni olib tashlaydi: saytda yana standart rasm ko'rinadi
@router.delete('/delete_site_image/{key}')
@has_access(roles=['admin'])
async def delete_site_image(key: str,
                            current_user: User = Depends(get_current_user),
                            db: AsyncSession = Depends(get_db)):
    if key not in SITE_IMAGE_SLOTS:
        raise HTTPException(status_code=404, detail="Bunaqa fon mavjud emas")

    site_image = await db.get(SiteImage, key)
    if site_image is not None:
        await db.delete(site_image)
        await db.commit()
    return {"message": "Standart fon rasmi tiklandi"}
