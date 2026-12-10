from typing import Literal, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.api.v1.services.uploud_img import save_file
from src.base.db import get_db
from src.models import CustomPage, User
from src.pagination import Pagination, paginate
from src.search import apply_search
from src.security import get_current_user, has_access
from src.slug import normalize_slug, unique_slug

router = APIRouter()

NOT_FOUND = "Bunaqa sahifa mavjud emas"


def serialize(page: CustomPage, with_text: bool = True) -> dict:
    data = dict(
        id=page.id,
        slug=page.slug,
        title_uz=page.title_uz,
        title_ru=page.title_ru,
        title_en=page.title_en,
        photo=page.photo,
        is_published=page.is_published,
        created_at=page.created_at,
        updated_at=page.updated_at,
    )
    if with_text:
        data.update(text_uz=page.text_uz, text_ru=page.text_ru, text_en=page.text_en)
    return data


async def resolve_slug(db: AsyncSession, slug: Optional[str], title_uz: str,
                       exclude_id: Optional[int] = None) -> str:
    """Admin manzil yozgan bo'lsa o'sha (band bo'lsa xato), aks holda sarlavhadan yasaladi."""
    if slug and slug.strip():
        clean = normalize_slug(slug)
        if not clean:
            raise HTTPException(status_code=400,
                                detail="Sahifa manzili faqat lotin harflari, raqam va chiziqchadan iborat bo'lsin")
        stmt = select(CustomPage.id).where(CustomPage.slug == clean)
        if exclude_id is not None:
            stmt = stmt.where(CustomPage.id != exclude_id)
        if await db.scalar(stmt):
            raise HTTPException(status_code=400,
                                detail=f"\"{clean}\" manzili boshqa sahifada band. Boshqa manzil yozing")
        return clean
    return await unique_slug(db, CustomPage, normalize_slug(title_uz), exclude_id)


async def get_or_404(db: AsyncSession, page_id: int) -> CustomPage:
    page = await db.get(CustomPage, page_id)
    if page is None:
        raise HTTPException(status_code=404, detail=NOT_FOUND)
    return page


@router.get('/get_pages')
@has_access(roles=['admin'])
async def get_pages(pagination: Pagination = Depends(),
                    search: Optional[str] = Query(None, max_length=200),
                    status: Optional[Literal['published', 'draft']] = None,
                    response: Response = None,
                    current_user: User = Depends(get_current_user),
                    db: AsyncSession = Depends(get_db)):
    query = select(CustomPage).order_by(CustomPage.id.desc())
    if status is not None:
        query = query.where(CustomPage.is_published == (status == 'published'))
    query = apply_search(query, search,
                         CustomPage.title_uz, CustomPage.title_ru, CustomPage.title_en, CustomPage.slug)
    result = await db.execute(await paginate(db, query, pagination, response))
    return [serialize(page, with_text=False) for page in result.scalars().all()]


@router.get('/page_detail/{page_id}')
@has_access(roles=['admin'])
async def page_detail(page_id: int,
                      current_user: User = Depends(get_current_user),
                      db: AsyncSession = Depends(get_db)):
    return serialize(await get_or_404(db, page_id))


# Sayt uchun: faqat e'lon qilingan sahifa ochiladi
@router.get('/by_slug/{slug}')
async def page_by_slug(slug: str, db: AsyncSession = Depends(get_db)):
    page = await db.scalar(
        select(CustomPage).where(CustomPage.slug == slug, CustomPage.is_published.is_(True))
    )
    if page is None:
        raise HTTPException(status_code=404, detail=NOT_FOUND)
    return serialize(page)


@router.post('/add_page')
@has_access(roles=['admin'])
async def add_page(title_uz: str = Form(..., min_length=1),
                   title_ru: str = Form(''),
                   title_en: str = Form(''),
                   text_uz: str = Form(''),
                   text_ru: str = Form(''),
                   text_en: str = Form(''),
                   slug: Optional[str] = Form(None),
                   is_published: bool = Form(True),
                   photo: UploadFile = File(None),
                   current_user: User = Depends(get_current_user),
                   db: AsyncSession = Depends(get_db)):
    page = CustomPage(
        slug=await resolve_slug(db, slug, title_uz),
        title_uz=title_uz.strip(),
        title_ru=title_ru.strip(),
        title_en=title_en.strip(),
        text_uz=text_uz,
        text_ru=text_ru,
        text_en=text_en,
        is_published=is_published,
        photo=await save_file(photo) if photo else None,
    )
    db.add(page)
    await db.commit()
    await db.refresh(page)
    return {"message": "Sahifa muvaffaqiyatli yaratildi", **serialize(page, with_text=False)}


@router.put('/update_page/{page_id}')
@has_access(roles=['admin'])
async def update_page(page_id: int,
                      title_uz: str = Form(..., min_length=1),
                      title_ru: str = Form(''),
                      title_en: str = Form(''),
                      text_uz: str = Form(''),
                      text_ru: str = Form(''),
                      text_en: str = Form(''),
                      slug: Optional[str] = Form(None),
                      is_published: bool = Form(True),
                      remove_photo: bool = Form(False),
                      photo: UploadFile = File(None),
                      current_user: User = Depends(get_current_user),
                      db: AsyncSession = Depends(get_db)):
    page = await get_or_404(db, page_id)
    # manzil bo'sh yuborilsa, eskisi saqlanadi: tarqatilgan havolalar buzilmasin
    if slug and slug.strip():
        page.slug = await resolve_slug(db, slug, title_uz, exclude_id=page.id)
    page.title_uz = title_uz.strip()
    page.title_ru = title_ru.strip()
    page.title_en = title_en.strip()
    page.text_uz = text_uz
    page.text_ru = text_ru
    page.text_en = text_en
    page.is_published = is_published
    if photo:
        page.photo = await save_file(photo)
    elif remove_photo:
        page.photo = None
    await db.commit()
    await db.refresh(page)
    return {"message": "Sahifa muvaffaqiyatli yangilandi", **serialize(page, with_text=False)}


@router.delete('/delete_page/{page_id}')
@has_access(roles=['admin'])
async def delete_page(page_id: int,
                      current_user: User = Depends(get_current_user),
                      db: AsyncSession = Depends(get_db)):
    page = await get_or_404(db, page_id)
    await db.delete(page)
    await db.commit()
    return {"message": f"{page.title_uz} o'chirildi"}
