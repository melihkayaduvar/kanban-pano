from fastapi import APIRouter, Depends, HTTPException

from app.bagimliliklar import erisim_dogrula, get_current_user, get_depo, sahip_dogrula
from app.depo import Depo
from app.modeller import Pano, PanoDetay, PanoOlustur, Sutun, SutunOlustur, Uye, UyeEkle
from app.orm_modeller import KullaniciDB

router = APIRouter(prefix="/panolar", tags=["panolar"])


@router.get("", response_model=list[Pano])
def pano_liste(
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> list[Pano]:
    return depo.pano_listele(kullanici.id)


@router.post("", response_model=Pano, status_code=201)
def pano_olustur(
    veri: PanoOlustur,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Pano:
    return depo.pano_olustur(veri, sahip_id=kullanici.id)


@router.get("/{pano_id}", response_model=PanoDetay)
def pano_detay(
    pano_id: int,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> PanoDetay:
    pano = erisim_dogrula(depo.pano_db_getir(pano_id), kullanici)
    return depo.pano_detay(pano)


@router.delete("/{pano_id}", status_code=204)
def pano_sil(
    pano_id: int,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> None:
    pano = depo.pano_db_getir(pano_id)
    if pano is None:
        raise HTTPException(status_code=404, detail="Pano bulunamadı")
    if kullanici.rol != "yonetici":
        sahip_dogrula(pano, kullanici)
    depo.pano_sil(pano)


@router.post("/{pano_id}/uyeler", response_model=Uye, status_code=201)
def uye_ekle(
    pano_id: int,
    veri: UyeEkle,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Uye:
    pano = sahip_dogrula(depo.pano_db_getir(pano_id), kullanici)
    return depo.uye_ekle(pano, veri.kullanici_adi)


@router.delete("/{pano_id}/uyeler/{uye_id}", status_code=204)
def uye_cikar(
    pano_id: int,
    uye_id: int,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> None:
    pano = sahip_dogrula(depo.pano_db_getir(pano_id), kullanici)
    depo.uye_cikar(pano, uye_id)


@router.post("/{pano_id}/sutunlar", response_model=Sutun, status_code=201)
def sutun_ekle(
    pano_id: int,
    veri: SutunOlustur,
    kullanici: KullaniciDB = Depends(get_current_user),
    depo: Depo = Depends(get_depo),
) -> Sutun:
    pano = erisim_dogrula(depo.pano_db_getir(pano_id), kullanici)
    return depo.sutun_ekle(pano, veri)
