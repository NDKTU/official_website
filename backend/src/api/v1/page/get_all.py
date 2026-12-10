from typing import Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.base.db import get_db
from src.models import Page, Category
from src.pagination import Pagination, paginate
from src.search import apply_search

router = APIRouter()


@router.get('/get_pages')
async def get_page(pagination: Pagination = Depends(),
                   search: Optional[str] = Query(None, max_length=200),
                   category_id: Optional[int] = None,
                   response: Response = None,
                   db: AsyncSession = Depends(get_db)):
    query = (
        select(Page.id.label('page_id'),
               Page.name_uz.label('name_uz'),
               Page.name_ru.label('name_ru'),
               Page.name_en.label('name_en'),
               Page.title_uz.label('title_uz'),
               Page.title_ru.label('title_ru'),
               Page.title_en.label('title_en'),
               Page.text_uz.label('text_uz'),
               Page.text_ru.label('text_ru'),
               Page.text_en.label('text_en'),
               Page.time.label('time'),
               Page.order.label('order'),
               Category.name_uz.label('category_name_uz'),
               Category.id.label('category_id'),
               ).outerjoin(Category)
        .order_by(Page.order, Page.name_uz, Page.id)
    )
    if category_id is not None:
        query = query.where(Page.category_id == category_id)
    query = apply_search(query, search,
                         Page.name_uz, Page.name_ru, Page.name_en,
                         Page.title_uz, Page.title_ru, Page.title_en)
    stmt = await db.execute(await paginate(db, query, pagination, response))

    results = stmt.fetchall()

    return [
        dict(
            page_id=item.page_id,
            page_name_uz=item.name_uz,
            page_name_ru=item.name_ru,
            page_name_en=item.name_en,
            page_title_uz=item.title_uz,
            page_title_ru=item.title_ru,
            page_title_en=item.title_en,
            page_text_uz=item.text_uz,
            page_text_ru=item.text_ru,
            page_text_en=item.text_en,
            page_time=item.time,
            page_order=item.order,
            category_name_uz=item.category_name_uz,
            category_id=item.category_id
            # category_name_uz=item.category_name_uz
        )
        for item in results
    ]
