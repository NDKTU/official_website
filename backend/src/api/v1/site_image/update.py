from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession

from src.api.v1.services.uploud_img import save_file
from src.base.db import get_db
from src.models import User, SiteImage
from src.models.site_image import SITE_IMAGE_SLOTS
from src.security import get_current_user, has_access

router = APIRouter()


@router.put('/update_site_image/{key}')
@has_access(roles=['admin'])
async def update_site_image(
        key: str,
        photo: UploadFile = File(...),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)):
    if key not in SITE_IMAGE_SLOTS:
        raise HTTPException(status_code=404, detail="Bunaqa fon mavjud emas")

    photo_path = await save_file(photo)
    site_image = await db.get(SiteImage, key)
    if site_image is None:
        db.add(SiteImage(key=key, photo=photo_path))
    else:
        site_image.photo = photo_path
    await db.commit()
    return {"message": "Fon rasmi muvaffaqiyatli yangilandi", "photo": photo_path}
