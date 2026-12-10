from typing import Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy import select, Result
from sqlalchemy.orm import joinedload
from sqlalchemy.ext.asyncio import AsyncSession

from src.base.db import get_db
from src.models import Department, DepartmentPage
from src.pagination import Pagination, paginate
from src.search import apply_search

router = APIRouter()


@router.get('/get_all_pages')
async def get_all_pages(
    pagination: Pagination = Depends(),
    search: Optional[str] = Query(None, max_length=200),
    department_id: Optional[int] = None,
    faculty_id: Optional[int] = None,
    response: Response = None,
    db: AsyncSession = Depends(get_db)
    ):
    stmt = select(DepartmentPage).order_by(DepartmentPage.order, DepartmentPage.name_uz, DepartmentPage.id)
    if department_id is not None:
        stmt = stmt.where(DepartmentPage.department_id == department_id)
    if faculty_id is not None:
        stmt = stmt.where(DepartmentPage.department_id.in_(
            select(Department.id).where(Department.faculty_id == faculty_id)
        ))
    stmt = apply_search(stmt, search,
                        DepartmentPage.name_uz, DepartmentPage.name_ru, DepartmentPage.name_en,
                        DepartmentPage.title_uz, DepartmentPage.title_ru, DepartmentPage.title_en)
    stmt = (await paginate(db, stmt, pagination, response)).options(
        joinedload(DepartmentPage.department)
    )
    result: Result = await db.execute(stmt)
    page_data = result.scalars().all()
    return page_data
