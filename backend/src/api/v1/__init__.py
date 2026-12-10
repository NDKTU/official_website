from fastapi import APIRouter
from .category import category_router
from .faculty import faculty_router
from .user import user_router
from .department import department_router
from .page import page_router
from .services import upload_router
from .news import news_router
from .department_page import department_page_router
from .faculty_page import faculty_page_router
from .apply import apply_router
from .agency import agency_router
from .agency_page import agency_page_router
from .carousel import carousel_router
from .site_image import site_image_router
from .site_setting import site_setting_router
from .custom_page import custom_page_router
from .search import search_router

api_v1_router = APIRouter(prefix='/v1')


api_v1_router.include_router(category_router)
api_v1_router.include_router(faculty_router)
api_v1_router.include_router(user_router)
api_v1_router.include_router(department_router)
api_v1_router.include_router(page_router)
api_v1_router.include_router(upload_router)
api_v1_router.include_router(news_router)
api_v1_router.include_router(department_page_router)
api_v1_router.include_router(faculty_page_router)
api_v1_router.include_router(apply_router)
api_v1_router.include_router(agency_router)
api_v1_router.include_router(agency_page_router)
api_v1_router.include_router(carousel_router)
api_v1_router.include_router(site_image_router)
api_v1_router.include_router(site_setting_router)
api_v1_router.include_router(custom_page_router)
api_v1_router.include_router(search_router)
