import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.depo import Depo
from app.guvenlik import token_dogrula
from app.orm_modeller import KullaniciDB, PanoDB
from app.veritabani import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> KullaniciDB:
    kimlik_hatasi = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Kimlik doğrulanamadı",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = token_dogrula(token)
        kullanici_id = int(payload["sub"])
    except (jwt.InvalidTokenError, KeyError, ValueError):
        raise kimlik_hatasi from None

    kullanici = db.get(KullaniciDB, kullanici_id)
    if kullanici is None:
        raise kimlik_hatasi
    return kullanici


def get_current_admin(
    kullanici: KullaniciDB = Depends(get_current_user),
) -> KullaniciDB:
    if kullanici.rol != "yonetici":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bu işlem için yönetici yetkisi gerekir",
        )
    return kullanici


def get_depo(db: Session = Depends(get_db)) -> Depo:
    return Depo(db)


def erisim_dogrula(pano: PanoDB | None, kullanici: KullaniciDB) -> PanoDB:
    if pano is None:
        raise HTTPException(status_code=404, detail="Pano bulunamadı")
    if all(u.kullanici_id != kullanici.id for u in pano.uyeler):
        raise HTTPException(status_code=403, detail="Bu panonun üyesi değilsiniz")
    return pano


def sahip_dogrula(pano: PanoDB | None, kullanici: KullaniciDB) -> PanoDB:
    pano = erisim_dogrula(pano, kullanici)
    if pano.sahip_id != kullanici.id:
        raise HTTPException(status_code=403, detail="Bu işlem yalnız pano sahibine açık")
    return pano
