from fastapi import APIRouter, Depends, HTTPException

from app.bagimliliklar import erisim_dogrula, get_current_user, get_depo
from app.depo import Depo
from app.modeller import Kart, KartOlustur, Sutun, SutunGuncelle
from app.orm_modeller import KullaniciDB, SutunDB

router = APIRouter(prefix="/sutunlar", tags=["sutunlar"])


def _sutun_erisimi(sutun_id: int, kullanici: KullaniciDB, depo: Depo) -> SutunDB:
    sutun = depo.sutun_db_getir(sutun_id)
    if sutun is None:
        raise HTTPException(status_code=404, detail="Sütun bulunamadı")
    erisim_dogrula(sutun.pano, kullanici)
    return sutun


@router.patch("/{sutun_id}", response_model=Sutun)
def sutun_guncelle(
    sutun_id: int,
    veri: SutunGuncelle,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Sutun:
    sutun = _sutun_erisimi(sutun_id, kullanici, depo)
    return depo.sutun_guncelle(sutun, veri)


@router.post("/{sutun_id}/kartlar", response_model=Kart, status_code=201)
def kart_ekle(
    sutun_id: int,
    veri: KartOlustur,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Kart:
    sutun = _sutun_erisimi(sutun_id, kullanici, depo)
    return depo.kart_ekle(sutun, veri, olusturan_id=kullanici.id)
