from fastapi import APIRouter, Depends, HTTPException

from app.bagimliliklar import erisim_dogrula, get_current_user, get_depo
from app.depo import Depo
from app.modeller import BanaAtananKart, Kart, KartGuncelle, KartTasi
from app.orm_modeller import KartDB, KullaniciDB

router = APIRouter(prefix="/kartlar", tags=["kartlar"])


def _kart_erisimi(kart_id: int, kullanici: KullaniciDB, depo: Depo) -> KartDB:
    kart = depo.kart_db_getir(kart_id)
    if kart is None:
        raise HTTPException(status_code=404, detail="Kart bulunamadı")
    erisim_dogrula(kart.sutun.pano, kullanici)
    return kart


# Sabit yol /{kart_id} rotasından önce tanımlanmalı.
@router.get("/bana-atananlar", response_model=list[BanaAtananKart])
def bana_atananlar(
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> list[BanaAtananKart]:
    return depo.bana_atananlar(kullanici.id)


@router.patch("/{kart_id}", response_model=Kart)
def kart_guncelle(
    kart_id: int,
    veri: KartGuncelle,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Kart:
    kart = _kart_erisimi(kart_id, kullanici, depo)
    return depo.kart_guncelle(kart, veri)


@router.delete("/{kart_id}", status_code=204)
def kart_sil(
    kart_id: int,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> None:
    kart = _kart_erisimi(kart_id, kullanici, depo)
    depo.kart_sil(kart)


@router.patch("/{kart_id}/tasi", response_model=Kart)
def kart_tasi(
    kart_id: int,
    veri: KartTasi,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Kart:
    kart = _kart_erisimi(kart_id, kullanici, depo)
    return depo.kart_tasi(kart, veri.hedef_sutun_id, veri.yeni_sira)
