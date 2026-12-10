from typing import Literal, Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import Carousel
from src.pagination import Pagination, paginate
from src.search import apply_search

router = APIRouter()


@router.get('/get_carousels')
async def get_carousels(pagination: Pagination = Depends(),
                        search: Optional[str] = Query(None, max_length=200),
                        # link: tashqi havolali, text: ichki sahifali, none: "Batafsil"siz
                        more: Optional[Literal['link', 'text', 'none']] = None,
                        response: Response = None,
                        db: AsyncSession = Depends(get_db)):
    query = select(Carousel).order_by(Carousel.order, Carousel.id)
    has_link = func.coalesce(func.trim(Carousel.link), '') != ''
    has_text = or_(Carousel.text_uz != '', Carousel.text_ru != '', Carousel.text_en != '')
    if more == 'link':
        query = query.where(has_link)
    elif more == 'text':
        query = query.where(~has_link, has_text)
    elif more == 'none':
        query = query.where(~has_link, ~has_text)
    query = apply_search(query, search,
                         Carousel.title_uz, Carousel.title_ru, Carousel.title_en,
                         Carousel.subtitle_uz, Carousel.subtitle_ru, Carousel.subtitle_en)
    stmt = await db.execute(await paginate(db, query, pagination, response))
    results = stmt.scalars().all()

    # batafsil matn (text_*) ro'yxatda yuborilmaydi, u carousel_detail orqali olinadi
    return [
        dict(
            carousel_id=item.id,
            title_uz=item.title_uz,
            title_ru=item.title_ru,
            title_en=item.title_en,
            subtitle_uz=item.subtitle_uz,
            subtitle_ru=item.subtitle_ru,
            subtitle_en=item.subtitle_en,
            description_uz=item.description_uz,
            description_ru=item.description_ru,
            description_en=item.description_en,
            photo=item.photo,
            link=item.link,
            order=item.order,
            has_text=bool(item.text_uz or item.text_ru or item.text_en),
        )
        for item in results
    ]
