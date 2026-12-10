from fastapi import APIRouter

from src.api.v1.custom_page.routes import router

custom_page_router = APIRouter(prefix='/custom_page', tags=['CustomPage'])
custom_page_router.include_router(router)
