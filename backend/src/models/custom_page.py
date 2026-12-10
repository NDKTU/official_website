from sqlalchemy import Boolean, Column, DateTime, Integer, String, func

from src.base.db import Base


class CustomPage(Base):
    """Hech qaysi bo'limga bog'lanmagan mustaqil sahifa.

    Saytda /page/<slug> manzilida ochiladi: havolasini menyu, karusel,
    matn yoki boshqa kerakli joyga qo'yib ishlatiladi.
    """
    __tablename__ = 'custom_pages'

    id = Column(Integer, primary_key=True)
    slug = Column(String(120), nullable=False, unique=True, index=True)
    title_uz = Column(String, nullable=False)
    title_ru = Column(String, nullable=False, default='', server_default='')
    title_en = Column(String, nullable=False, default='', server_default='')
    text_uz = Column(String, nullable=False, default='', server_default='')
    text_ru = Column(String, nullable=False, default='', server_default='')
    text_en = Column(String, nullable=False, default='', server_default='')
    photo = Column(String, nullable=True)
    # o'chirilsa sahifa saytda ochilmaydi (qoralama)
    is_published = Column(Boolean, nullable=False, default=True, server_default='true')
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now(), onupdate=func.now())
