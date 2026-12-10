from sqlalchemy import Column, String

from src.base.db import Base

# Saytdagi fon rasmlari uchun joylar (slotlar). Kalit -> admin paneldagi nomi.
# Yangi fon qo'shish uchun shu yerga kalit qo'shiladi va saytda o'sha kalit ishlatiladi.
SITE_IMAGE_SLOTS = {
    "hero_bg": "Bosh sahifa karuseli foni (slayd rasmi bo'lmasa yoki slayd yo'q bo'lsa)",
    "stats_bg": "Statistika bo'limi foni",
}


class SiteImage(Base):
    __tablename__ = 'site_images'

    key = Column(String, primary_key=True)
    photo = Column(String, nullable=False)
