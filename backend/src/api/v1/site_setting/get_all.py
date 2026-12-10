from fastapi import APIRouter, Depends
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import SiteSetting
from src.schemas.site_setting import SITE_SETTING_SECTIONS, SITE_SETTING_DEFAULTS

router = APIRouter()


# Saytning barcha umumiy ma'lumotlari bitta so'rovda.
# Admin saqlamagan bo'limlar uchun standart (saytdagi hozirgi) qiymatlar qaytadi;
# "saved" ro'yxatida admin tomonidan saqlangan bo'limlar kalitlari bo'ladi.
@router.get('/get_site_settings')
async def get_site_settings(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SiteSetting))
    stored = {item.key: item.value for item in result.scalars().all()}

    data, saved = {}, []
    for key, (schema, _label) in SITE_SETTING_SECTIONS.items():
        value = stored.get(key)
        if value is not None:
            try:
                data[key] = schema.model_validate(value).model_dump()
                saved.append(key)
                continue
            except ValidationError:
                pass  # eski/buzilgan qiymat bo'lsa standartga qaytamiz
        data[key] = SITE_SETTING_DEFAULTS[key]

    return {**data, 'saved': saved}
