from fastapi import APIRouter, Depends, Query, Response

from app.bagimliliklar import get_current_admin, get_depo
from app.depo import Depo
from app.modeller import PanoOzet
from app.orm_modeller import KullaniciDB

router = APIRouter(prefix="/yonetim", tags=["yonetim"])


@router.get("/panolar", response_model=list[PanoOzet])
def yonetim_panolar(
    response: Response,
    sayfa: int = Query(default=1, ge=1),
    boyut: int = Query(default=10, ge=1, le=100),
    _: KullaniciDB = Depends(get_current_admin),
    depo: Depo = Depends(get_depo),
) -> list[PanoOzet]:
    response.headers["X-Toplam-Kayit"] = str(depo.pano_sayisi())
    return depo.yonetim_panolar(sayfa, boyut)
