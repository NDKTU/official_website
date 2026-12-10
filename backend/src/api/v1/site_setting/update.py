from typing import Any, Dict

from fastapi import APIRouter, Body, Depends, HTTPException
from pydantic import ValidationError
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import User, SiteSetting
from src.schemas.site_setting import SITE_SETTING_SECTIONS
from src.security import get_current_user, has_access

router = APIRouter()


# Bitta bo'limni (admin paneldagi bitta tabni) to'liq saqlaydi
@router.put('/update_site_setting/{key}')
@has_access(roles=['admin'])
async def update_site_setting(
        key: str,
        value: Dict[str, Any] = Body(...),
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db)):
    if key not in SITE_SETTING_SECTIONS:
        raise HTTPException(status_code=404, detail="Bunaqa bo'lim mavjud emas")

    schema, label = SITE_SETTING_SECTIONS[key]
    try:
        clean = schema.model_validate(value).model_dump()
    except ValidationError as error:
        # "items → 2 → label → uz: ..." ko'rinishidagi o'qiladigan xabar (qator raqami 1 dan)
        lines = [
            " → ".join(str(part + 1) if isinstance(part, int) else part for part in item['loc'])
            + f": {item['msg'].removeprefix('Value error, ')}"
            for item in error.errors()
        ]
        raise HTTPException(status_code=422, detail="Saqlanmadi:\n" + "\n".join(lines))

    setting = await db.get(SiteSetting, key)
    if setting is None:
        db.add(SiteSetting(key=key, value=clean))
    else:
        setting.value = clean
    await db.commit()
    return {"message": f"\"{label}\" saqlandi", "value": clean}
