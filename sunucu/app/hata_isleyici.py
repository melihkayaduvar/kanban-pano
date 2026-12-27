import logging

from fastapi import Request
from fastapi.responses import JSONResponse

logger = logging.getLogger("kanban")


async def genel_500_isleyici(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("beklenmeyen hata: %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Beklenmeyen bir hata oluştu"},
    )
