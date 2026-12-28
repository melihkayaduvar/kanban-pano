from fastapi import APIRouter, Depends, HTTPException

from app.bagimliliklar import erisim_dogrula, get_current_user, get_depo
from app.depo import Depo
from app.modeller import BanaAtananKart, Kart, KartGuncelle, KartTasi, Yorum, YorumOlustur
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


@router.get("/{kart_id}/yorumlar", response_model=list[Yorum])
def yorum_liste(
    kart_id: int,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> list[Yorum]:
    kart = _kart_erisimi(kart_id, kullanici, depo)
    return depo.yorum_listele(kart)


@router.post("/{kart_id}/yorumlar", response_model=Yorum, status_code=201)
def yorum_ekle(
    kart_id: int,
    veri: YorumOlustur,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Yorum:
    kart = _kart_erisimi(kart_id, kullanici, depo)
    return depo.yorum_ekle(kart, veri, yazar_id=kullanici.id)


@router.delete("/{kart_id}/yorumlar/{yorum_id}", status_code=204)
def yorum_sil(
    kart_id: int,
    yorum_id: int,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> None:
    kart = _kart_erisimi(kart_id, kullanici, depo)
    yorum = depo.yorum_db_getir(yorum_id)
    if yorum is None or yorum.kart_id != kart.id:
        raise HTTPException(status_code=404, detail="Yorum bulunamadı")
    if yorum.yazar_id != kullanici.id and kart.sutun.pano.sahip_id != kullanici.id:
        raise HTTPException(status_code=403, detail="Bu yorumu silme yetkiniz yok")
    depo.yorum_sil(yorum)
