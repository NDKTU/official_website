import html
import re
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import Category, Department, DepartmentPage, Faculty, FacultyPage, News, Page

router = APIRouter()

LANGS = ('uz', 'ru', 'en')

# O'zbekcha apostrofning turli yozilishlari bitta belgiga keltiriladi: o'quv = oʻquv = o‘quv
APOSTROPHES = "ʻʼ‘’`´"
APOSTROPHE_TABLE = str.maketrans({ch: "'" for ch in APOSTROPHES})

# O'zbek kirill -> lotin: "кутубхона" deb yozilsa ham lotincha "kutubxona" topiladi
CYR_TO_LAT = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i',
    'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't',
    'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 's', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': "'", 'ы': 'i', 'ь': '',
    'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': "o'", 'қ': 'q', 'ғ': "g'", 'ҳ': 'h',
}
CYRILLIC_RE = re.compile('[а-яёўқғҳ]')

TAG_RE = re.compile(r'<(script|style)\b[^>]*>.*?</\1>|<[^>]+>', re.S | re.I)
SPACE_RE = re.compile(r'\s+')

# Natijalar turlari va ularning tartibi (bir xil moslikda qaysi biri oldinroq chiqadi)
TYPES = ('section', 'page', 'faculty', 'department', 'news')
PER_TYPE_LIMIT = 60
SNIPPET_RADIUS = 90


def normalize(text: str) -> str:
    return (text or '').translate(APOSTROPHE_TABLE).casefold()


def needles_for(query: str):
    """Qidiriladigan variantlar: so'rovning o'zi va (kirillda yozilgan bo'lsa) lotincha ko'rinishi."""
    base = normalize(query)
    variants = [base]
    if CYRILLIC_RE.search(base):
        latin = ''.join(CYR_TO_LAT.get(ch, ch) for ch in base)
        if latin != base:
            variants.append(latin)
    return variants


def plain_text(value: str) -> str:
    """HTML dan toza matn: teglar olib tashlanadi, &nbsp; kabilar ochiladi."""
    text = TAG_RE.sub(' ', value or '')
    return SPACE_RE.sub(' ', html.unescape(text)).strip()


def pick(row, field, lang):
    """Joriy tildagi qiymat, bo'sh bo'lsa o'zbekchasi."""
    return getattr(row, f'{field}_{lang}', None) or getattr(row, f'{field}_uz', None) or ''


def find_any(text: str, needles):
    """Birinchi mos kelgan variant: (o'rni, uzunligi) yoki (-1, 0)."""
    lowered = normalize(text)
    for needle in needles:
        position = lowered.find(needle)
        if position >= 0:
            return position, len(needle)
    return -1, 0


def contains_any(text: str, needles) -> bool:
    return find_any(text, needles)[0] >= 0


def make_snippet(text: str, needles) -> str:
    if not text:
        return ''
    position, length = find_any(text, needles)
    if position < 0:
        return text[:SNIPPET_RADIUS * 2].rstrip() + ('…' if len(text) > SNIPPET_RADIUS * 2 else '')
    start = max(0, position - SNIPPET_RADIUS)
    end = min(len(text), position + length + SNIPPET_RADIUS)
    # so'z o'rtasidan kesilmasin
    if start > 0:
        space = text.find(' ', start)
        start = space + 1 if 0 <= space < position else start
    if end < len(text):
        space = text.rfind(' ', position + length, end)
        end = space if space > 0 else end
    return ('…' if start > 0 else '') + text[start:end].strip() + ('…' if end < len(text) else '')


def snippet_for(row, match, needles, lang: str) -> str:
    """Matndan parcha: avval joriy tildagi matndan, topilmasa mos kelgan tildagi matndan.
    So'z faqat nomda bo'lsa — matn boshidan."""
    own = plain_text(pick(row, 'text', lang))
    if contains_any(own, needles):
        return make_snippet(own, needles)
    other = match[1].get('text', '')
    if contains_any(other, needles):
        return make_snippet(other, needles)
    return make_snippet(own or other, needles)


def sql_filter(columns, needles):
    """Bazada saralash: apostroflar bir xil ko'rinishga keltirilib, ILIKE bilan qidiriladi
    (bazaning en_US.utf8 lokali kirill harflarini ham katta-kichikka qaramay solishtiradi).
    Aniq tekshiruv va HTML teglari ichidagi tasodifiy mosliklarni chiqarib tashlash — Python'da."""
    conditions = []
    for needle in needles:
        escaped = needle.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')
        for column in columns:
            conditions.append(
                func.translate(column, APOSTROPHES, "'" * len(APOSTROPHES)).ilike(f'%{escaped}%', escape='\\'))
    return or_(*conditions)


def lang_columns(model, *fields):
    return [getattr(model, f'{field}_{lang}') for field in fields for lang in LANGS]


def score(name: str, title: str, body: str, needles, lang_hit: bool) -> Optional[int]:
    """Moslik darajasi (kattasi yaxshiroq). None — umuman mos emas."""
    n_name, n_title = normalize(name), normalize(title)
    if n_name in needles:
        value = 100
    elif any(n_name.startswith(needle) for needle in needles):
        value = 80
    elif any(needle in n_name for needle in needles):
        value = 60
    elif any(needle in n_title for needle in needles):
        value = 45
    elif contains_any(body, needles):
        value = 20
    else:
        return None
    return value + (5 if lang_hit else 0)


def best_match(row, needles, lang: str, fields=('name', 'title', 'text'), html_fields=('text',)):
    """Qator bo'yicha eng yaxshi moslik: avval joriy til, keyin boshqa tillar.
    Qaytaradi: (ball, {maydon: qiymat}, mos kelgan til) yoki None."""
    best = None
    for candidate in (lang,) + tuple(l for l in LANGS if l != lang):
        values = {}
        for field in fields:
            raw = getattr(row, f'{field}_{candidate}', None) or ''
            values[field] = plain_text(raw) if field in html_fields else raw
        result = score(values.get('name', ''), values.get('title', ''), values.get('text', ''),
                       needles, candidate == lang)
        if result is not None and (best is None or result > best[0]):
            best = (result, values, candidate)
    return best


@router.get('/search')
async def search(
        q: str = Query(..., min_length=1, max_length=100),
        lang: str = Query('uz'),
        type: Optional[str] = Query(None, description="section | page | faculty | department | news"),
        limit: int = Query(20, ge=1, le=100),
        db: AsyncSession = Depends(get_db)):
    query = SPACE_RE.sub(' ', q).strip()
    lang = lang if lang in LANGS else 'uz'
    needles = needles_for(query)
    if len(needles[0]) < 2:
        return {"query": query, "total": 0, "counts": {t: 0 for t in TYPES}, "capped": [], "results": []}

    found = []  # (ball, tur tartibi, sana, natija)

    capped = set()  # SQL cheklovi (PER_TYPE_LIMIT) to'lgan turlar: haqiqiy soni ko'proq bo'lishi mumkin

    def note_cap(kind, rows):
        if len(rows) >= PER_TYPE_LIMIT:
            capped.add(kind)

    def add(kind, rank, item, date=None):
        found.append((rank, -TYPES.index(kind), date.timestamp() if date else 0, item))

    # --- Menyu bo'limlari (kategoriyalar)
    rows = (await db.execute(
        select(Category).where(sql_filter(lang_columns(Category, 'name'), needles)).limit(PER_TYPE_LIMIT)
    )).scalars().all()
    note_cap('section', rows)
    for row in rows:
        match = best_match(row, needles, lang, fields=('name',), html_fields=())
        if match:
            add('section', match[0] + 10, dict(
                type='section', id=row.id, title=pick(row, 'name', lang), snippet='',
                section=None, url=f'/open-category/{row.id}'))

    # --- Menyu ichidagi sahifalar
    rows = (await db.execute(
        select(Page, Category).outerjoin(Category, Page.category_id == Category.id)
        .where(sql_filter(lang_columns(Page, 'name', 'title', 'text'), needles)).limit(PER_TYPE_LIMIT)
    )).all()
    note_cap('page', rows)
    for page, category in rows:
        match = best_match(page, needles, lang)
        if match and page.category_id:
            add('page', match[0], dict(
                type='page', id=page.id, title=pick(page, 'name', lang),
                snippet=snippet_for(page, match, needles, lang),
                section=pick(category, 'name', lang) if category else None,
                url=f'/open-category/{page.category_id}/page/{page.id}'))

    # --- Fakultetlar va ularning sahifalari
    rows = (await db.execute(
        select(Faculty).where(sql_filter(lang_columns(Faculty, 'name'), needles)).limit(PER_TYPE_LIMIT)
    )).scalars().all()
    note_cap('faculty', rows)
    for row in rows:
        match = best_match(row, needles, lang, fields=('name',), html_fields=())
        if match:
            add('faculty', match[0], dict(
                type='faculty', id=row.id, title=pick(row, 'name', lang), snippet='',
                section=None, url=f'/faculty/{row.id}'))

    rows = (await db.execute(
        select(FacultyPage, Faculty).outerjoin(Faculty, FacultyPage.faculty_id == Faculty.id)
        .where(sql_filter(lang_columns(FacultyPage, 'name', 'title', 'text'), needles)).limit(PER_TYPE_LIMIT)
    )).all()
    note_cap('faculty', rows)
    for page, faculty in rows:
        match = best_match(page, needles, lang)
        if match and page.faculty_id:
            add('faculty', match[0] - 5, dict(
                type='faculty', id=page.id, title=pick(page, 'name', lang),
                snippet=snippet_for(page, match, needles, lang),
                section=pick(faculty, 'name', lang) if faculty else None,
                url=f'/faculty/{page.faculty_id}/page/{page.id}'))

    # --- Kafedralar va ularning sahifalari
    rows = (await db.execute(
        select(Department).where(sql_filter(lang_columns(Department, 'name'), needles)).limit(PER_TYPE_LIMIT)
    )).scalars().all()
    note_cap('department', rows)
    for row in rows:
        match = best_match(row, needles, lang, fields=('name',), html_fields=())
        if match:
            add('department', match[0], dict(
                type='department', id=row.id, title=pick(row, 'name', lang), snippet='',
                section=None, url=f'/department/{row.id}'))

    rows = (await db.execute(
        select(DepartmentPage, Department).outerjoin(Department, DepartmentPage.department_id == Department.id)
        .where(sql_filter(lang_columns(DepartmentPage, 'name', 'title', 'text'), needles)).limit(PER_TYPE_LIMIT)
    )).all()
    note_cap('department', rows)
    for page, department in rows:
        match = best_match(page, needles, lang)
        if match and page.department_id:
            add('department', match[0] - 5, dict(
                type='department', id=page.id, title=pick(page, 'name', lang),
                snippet=snippet_for(page, match, needles, lang),
                section=pick(department, 'name', lang) if department else None,
                url=f'/department/{page.department_id}/page/{page.id}'))

    # --- Yangiliklar
    rows = (await db.execute(
        select(News).where(sql_filter(lang_columns(News, 'title', 'text'), needles))
        # cheklovga avval sarlavhasida mos kelganlar tushadi, keyin eng yangilari
        .order_by(sql_filter(lang_columns(News, 'title'), needles).desc(), News.time.desc().nullslast())
        .limit(PER_TYPE_LIMIT)
    )).scalars().all()
    note_cap('news', rows)
    for row in rows:
        # yangilikda "nom" yo'q: sarlavhaga mos kelish nomga mos kelish bilan teng
        match = best_match(row, needles, lang, fields=('title', 'text'))
        if match:
            title_hit = contains_any(match[1]['title'], needles)
            add('news', (60 if title_hit else 20) + (5 if match[2] == lang else 0), dict(
                type='news', id=row.id, title=pick(row, 'title', lang),
                snippet=snippet_for(row, match, needles, lang),
                section=None, photo=row.photo,
                date=row.time.isoformat() if row.time else None,
                url=f'/news-page/{row.id}'), row.time)

    counts = {kind: 0 for kind in TYPES}
    for *_rest, item in found:
        counts[item['type']] += 1

    if type in TYPES:
        found = [entry for entry in found if entry[3]['type'] == type]

    found.sort(key=lambda entry: (entry[0], entry[1], entry[2]), reverse=True)
    return {
        "query": query,
        "total": sum(counts.values()),
        "counts": counts,
        "capped": [kind for kind in TYPES if kind in capped],
        "results": [entry[3] for entry in found[:limit]],
    }
