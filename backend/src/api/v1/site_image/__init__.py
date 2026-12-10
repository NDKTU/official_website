from fastapi import APIRouter

from src.api.v1.site_image.get_all import router as get_all_router
from src.api.v1.site_image.update import router as update_router
from src.api.v1.site_image.delete import router as delete_router

site_image_router = APIRouter(prefix='/site_image', tags=['Site image'])


site_image_router.include_router(get_all_router)
site_image_router.include_router(update_router)
site_image_router.include_router(delete_router)
