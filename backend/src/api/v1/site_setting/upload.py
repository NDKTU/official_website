import os
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from src.api.v1.services.uploud_img import save_file, UPLOAD_DIR, CHUNK_SIZE
from src.models import User
from src.security import get_current_user, has_access

router = APIRouter()

VIDEO_EXTENSIONS = {".mp4", ".webm"}
VIDEO_CONTENT_TYPES = {"video/mp4", "video/webm"}
MAX_VIDEO_SIZE = 50 * 1024 * 1024  # nginx ham 50M gacha o'tkazadi


async def save_video(file: UploadFile) -> str:
    if not file or not file.filename:
        raise HTTPException(status_code=400, detail="Fayl yuborilmadi")
    extension = Path(file.filename).suffix.lower()
    if extension not in VIDEO_EXTENSIONS or file.content_type not in VIDEO_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Faqat MP4 yoki WEBM video yuklash mumkin")

    filepath = os.path.join(UPLOAD_DIR, f"{uuid4()}{extension}")
    total_size = 0
    with open(filepath, "wb") as buffer:
        while chunk := await file.read(CHUNK_SIZE):
            total_size += len(chunk)
            if total_size > MAX_VIDEO_SIZE:
                buffer.close()
                os.remove(filepath)
                raise HTTPException(status_code=413, detail="Video hajmi 50 MB dan oshmasin")
            buffer.write(chunk)
    return filepath


# Bo'limlardagi rasm/video uchun fayl yuklaydi va uning yo'lini qaytaradi.
# Yo'l bo'limga "Saqlash" bosilgandagina yoziladi.
@router.post('/upload_site_setting_file')
@has_access(roles=['admin'])
async def upload_site_setting_file(
        file: UploadFile = File(...),
        kind: str = Form('image'),
        current_user: User = Depends(get_current_user)):
    path = await (save_video(file) if kind == 'video' else save_file(file))
    return {"path": path}
