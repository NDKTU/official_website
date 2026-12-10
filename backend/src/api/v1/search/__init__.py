from fastapi import APIRouter

from src.api.v1.search.search import router as search_router_inner

search_router = APIRouter(tags=['Search'])

search_router.include_router(search_router_inner)
