import re
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

SLUG_MAX_LENGTH = 120
SLUG_PATTERN = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')

# O'zbek va rus kirill harflari lotinchaga
_CYRILLIC = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j',
    'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
    'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts',
    'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu',
    'я': 'ya', 'ў': 'o', 'қ': 'q', 'ғ': 'g', 'ҳ': 'h',
}


def slugify(text: str) -> str:
    """'O‘quv bo‘limi haqida' -> 'oquv-bolimi-haqida'"""
    text = (text or '').lower()
    text = ''.join(_CYRILLIC.get(ch, ch) for ch in text)
    # o‘, g‘ dagi apostroflar so'z ichida tushib qoladi
    text = re.sub(r"[‘’ʻʼ`´']", '', text)
    text = re.sub(r'[^a-z0-9]+', '-', text).strip('-')
    return text[:SLUG_MAX_LENGTH].rstrip('-')


def normalize_slug(value: Optional[str]) -> str:
    """Admin yozgan manzilni tozalaydi; noto'g'ri belgilar chiziqchaga aylanadi."""
    return slugify(value or '')


async def unique_slug(db: AsyncSession, model, base: str, exclude_id: Optional[int] = None) -> str:
    """Band bo'lsa oxiriga -2, -3 ... qo'shadi."""
    base = base or 'sahifa'
    stmt = select(model.slug).where(model.slug.like(f'{base}%'))
    if exclude_id is not None:
        stmt = stmt.where(model.id != exclude_id)
    taken = set((await db.execute(stmt)).scalars().all())
    if base not in taken:
        return base
    n = 2
    while True:
        suffix = f'-{n}'
        candidate = base[:SLUG_MAX_LENGTH - len(suffix)] + suffix
        if candidate not in taken:
            return candidate
        n += 1
