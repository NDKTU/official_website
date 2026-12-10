from fastapi import APIRouter

from src.api.v1.site_setting.get_all import router as get_all_router
from src.api.v1.site_setting.update import router as update_router
from src.api.v1.site_setting.upload import router as upload_router

site_setting_router = APIRouter(prefix='/site_setting', tags=['Site setting'])


site_setting_router.include_router(get_all_router)
site_setting_router.include_router(update_router)
site_setting_router.include_router(upload_router)
