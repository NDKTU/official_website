from datetime import date
from typing import Literal, Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import News
from src.pagination import Pagination, paginate
from src.search import apply_search

router = APIRouter()

@router.get('/get_news')
async def get_news(pagination: Pagination = Depends(),
                   search: Optional[str] = Query(None, max_length=200),
                   date_from: Optional[date] = None,
                   date_to: Optional[date] = None,
                   sort: Literal['new', 'old'] = 'new',
                   response: Response = None,
                   db: AsyncSession = Depends(get_db)):
    query = (
        select(
            News.id.label('news_id'),
            News.title_uz.label('title_uz'),
            News.title_ru.label('title_ru'),
            News.title_en.label('title_en'),
            News.text_uz.label('text_uz'),
            News.text_ru.label('text_ru'),
            News.text_en.label('text_en'),
            News.time.label('news_time'),
            News.photo.label('photo')
        )
        .order_by(News.id.desc() if sort == 'new' else News.id.asc())
    )
    if date_from is not None:
        query = query.where(func.date(News.time) >= date_from)
    if date_to is not None:
        query = query.where(func.date(News.time) <= date_to)
    query = apply_search(query, search, News.title_uz, News.title_ru, News.title_en)
    stmt = await db.execute(await paginate(db, query, pagination, response))
    results = stmt.fetchall()

    return [
        dict(
            news_id=item.news_id,
            title_uz=item.title_uz,
            title_ru=item.title_ru,
            title_en=item.title_en,
            text_uz=item.text_uz,
            text_ru=item.text_ru,
            text_en=item.text_en,
            news_time=item.news_time,
            photo=item.photo
        )
        for item in results
    ]
