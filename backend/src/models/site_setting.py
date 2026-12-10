from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import JSONB

from src.base.db import Base


# Saytdagi umumiy ma'lumotlar (raqamlar, aloqa, havolalar, hamkorlar, footer...).
# Har bir bo'lim (admin paneldagi tab) bitta qator: key -> JSON qiymat.
# Bo'limlar tuzilishi va standart qiymatlari: src/schemas/site_setting.py
class SiteSetting(Base):
    __tablename__ = 'site_settings'

    key = Column(String, primary_key=True)
    value = Column(JSONB, nullable=False)
