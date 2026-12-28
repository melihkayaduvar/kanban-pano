from datetime import datetime

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.modeller import (
    BanaAtananKart,
    Kart,
    KartGuncelle,
    KartOlustur,
    Pano,
    PanoDetay,
    PanoOlustur,
    PanoOzet,
    Sutun,
    SutunGuncelle,
    SutunOlustur,
    Uye,
    Yorum,
    YorumOlustur,
)
from app.orm_modeller import KartDB, KullaniciDB, PanoDB, PanoUyeDB, SutunDB, YorumDB

PANO_SABLONLARI: dict[str, tuple[str, ...]] = {
    "varsayilan": ("Yapılacak", "Yapılıyor", "Bitti"),
    "yazilim": ("Backlog", "Geliştirme", "Test", "Tamamlandı"),
    "ders": ("Konular", "Çalışılıyor", "Tekrar", "Hazır"),
}


def _yeniden_numarala(liste: list) -> None:
    for i, nesne in enumerate(liste):
        nesne.sira = i


class Depo:
    def __init__(self, db: Session) -> None:
        self.db = db

    def pano_db_getir(self, pano_id: int) -> PanoDB | None:
        return self.db.get(PanoDB, pano_id)

    def sutun_db_getir(self, sutun_id: int) -> SutunDB | None:
        return self.db.get(SutunDB, sutun_id)

    def kart_db_getir(self, kart_id: int) -> KartDB | None:
        return self.db.get(KartDB, kart_id)

    def yorum_db_getir(self, yorum_id: int) -> YorumDB | None:
        return self.db.get(YorumDB, yorum_id)

    def pano_listele(self, kullanici_id: int) -> list[Pano]:
        stmt = (
            select(PanoDB)
            .join(PanoUyeDB, PanoUyeDB.pano_id == PanoDB.id)
            .where(PanoUyeDB.kullanici_id == kullanici_id)
            .order_by(PanoDB.id)
        )
        panolar = self.db.execute(stmt).scalars().all()
        return [Pano.model_validate(p, from_attributes=True) for p in panolar]

    def pano_olustur(self, veri: PanoOlustur, sahip_id: int) -> Pano:
        pano_db = PanoDB(
            ad=veri.ad,
            sahip_id=sahip_id,
            olusturma_zamani=datetime.now().isoformat(),
        )
        pano_db.uyeler.append(PanoUyeDB(kullanici_id=sahip_id))
        for i, ad in enumerate(PANO_SABLONLARI[veri.sablon]):
            pano_db.sutunlar.append(SutunDB(ad=ad, sira=i))
        self.db.add(pano_db)
        self.db.commit()
        self.db.refresh(pano_db)
        return Pano.model_validate(pano_db, from_attributes=True)

    def pano_detay(self, pano_db: PanoDB) -> PanoDetay:
        uyeler = [
            Uye(kullanici_id=u.kullanici_id, kullanici_adi=u.kullanici.kullanici_adi)
            for u in pano_db.uyeler
        ]
        sutunlar = [Sutun.model_validate(s, from_attributes=True) for s in pano_db.sutunlar]
        kartlar = [
            Kart.model_validate(k, from_attributes=True)
            for s in pano_db.sutunlar
            for k in s.kartlar
        ]
        return PanoDetay(
            id=pano_db.id,
            ad=pano_db.ad,
            sahip_id=pano_db.sahip_id,
            olusturma_zamani=pano_db.olusturma_zamani,
            uyeler=uyeler,
            sutunlar=sutunlar,
            kartlar=kartlar,
        )

    def pano_sil(self, pano_db: PanoDB) -> None:
        self.db.delete(pano_db)
        self.db.commit()

    def uye_ekle(self, pano_db: PanoDB, kullanici_adi: str) -> Uye:
        stmt = select(KullaniciDB).where(KullaniciDB.kullanici_adi == kullanici_adi)
        kullanici = self.db.execute(stmt).scalar_one_or_none()
        if kullanici is None:
            raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")
        if any(u.kullanici_id == kullanici.id for u in pano_db.uyeler):
            raise HTTPException(status_code=409, detail="Bu kullanıcı zaten üye")
        self.db.add(PanoUyeDB(pano_id=pano_db.id, kullanici_id=kullanici.id))
        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(status_code=409, detail="Bu kullanıcı zaten üye") from None
        return Uye(kullanici_id=kullanici.id, kullanici_adi=kullanici.kullanici_adi)

    def uye_cikar(self, pano_db: PanoDB, kullanici_id: int) -> None:
        if kullanici_id == pano_db.sahip_id:
            raise HTTPException(status_code=409, detail="Pano sahibi kendini çıkaramaz")
        uyelik = next((u for u in pano_db.uyeler if u.kullanici_id == kullanici_id), None)
        if uyelik is None:
            raise HTTPException(status_code=404, detail="Bu kullanıcı panonun üyesi değil")
        pano_db.uyeler.remove(uyelik)
        for sutun in pano_db.sutunlar:
            for kart in sutun.kartlar:
                if kart.atanan_id == kullanici_id:
                    kart.atanan_id = None
        self.db.commit()

    def sutun_ekle(self, pano_db: PanoDB, veri: SutunOlustur) -> Sutun:
        sutun_db = SutunDB(ad=veri.ad, sira=len(pano_db.sutunlar))
        pano_db.sutunlar.append(sutun_db)
        self.db.commit()
        self.db.refresh(sutun_db)
        return Sutun.model_validate(sutun_db, from_attributes=True)

    def sutun_guncelle(self, sutun_db: SutunDB, veri: SutunGuncelle) -> Sutun:
        if veri.ad is not None:
            sutun_db.ad = veri.ad
        if veri.sira is not None:
            sutunlar = list(sutun_db.pano.sutunlar)
            sutunlar.remove(sutun_db)
            sutunlar.insert(min(veri.sira, len(sutunlar)), sutun_db)
            _yeniden_numarala(sutunlar)
        self.db.commit()
        self.db.refresh(sutun_db)
        return Sutun.model_validate(sutun_db, from_attributes=True)

    def _atama_dogrula(self, pano_db: PanoDB, atanan_id: int | None) -> None:
        if atanan_id is None:
            return
        if all(u.kullanici_id != atanan_id for u in pano_db.uyeler):
            raise HTTPException(
                status_code=422, detail="Kart yalnız panonun bir üyesine atanabilir"
            )

    def kart_ekle(self, sutun_db: SutunDB, veri: KartOlustur, olusturan_id: int) -> Kart:
        self._atama_dogrula(sutun_db.pano, veri.atanan_id)
        kart_db = KartDB(
            **veri.model_dump(),
            sira=len(sutun_db.kartlar),
            olusturan_id=olusturan_id,
        )
        sutun_db.kartlar.append(kart_db)
        self.db.commit()
        self.db.refresh(kart_db)
        return Kart.model_validate(kart_db, from_attributes=True)

    def kart_guncelle(self, kart_db: KartDB, veri: KartGuncelle) -> Kart:
        degisenler = veri.model_dump(exclude_unset=True)
        if "atanan_id" in degisenler:
            self._atama_dogrula(kart_db.sutun.pano, degisenler["atanan_id"])
        for alan, deger in degisenler.items():
            if alan in ("baslik", "aciklama") and deger is None:
                continue
            setattr(kart_db, alan, deger)
        self.db.commit()
        self.db.refresh(kart_db)
        return Kart.model_validate(kart_db, from_attributes=True)

    def kart_sil(self, kart_db: KartDB) -> None:
        sutun = kart_db.sutun
        sutun.kartlar.remove(kart_db)
        _yeniden_numarala(sutun.kartlar)
        self.db.commit()

    def kart_tasi(self, kart_db: KartDB, hedef_sutun_id: int, yeni_sira: int) -> Kart:
        kaynak_sutun = kart_db.sutun
        hedef_sutun = self.db.get(SutunDB, hedef_sutun_id)
        # Kartın başka bir panoya sızmasını önler.
        if hedef_sutun is None or hedef_sutun.pano_id != kaynak_sutun.pano_id:
            raise HTTPException(
                status_code=422, detail="Hedef sütun bu panoya ait değil"
            )

        kaynak = list(kaynak_sutun.kartlar)
        kaynak.remove(kart_db)
        hedef = kaynak if hedef_sutun.id == kaynak_sutun.id else list(hedef_sutun.kartlar)
        hedef.insert(max(0, min(yeni_sira, len(hedef))), kart_db)

        kart_db.sutun = hedef_sutun
        _yeniden_numarala(kaynak)
        _yeniden_numarala(hedef)
        self.db.commit()
        self.db.refresh(kart_db)
        return Kart.model_validate(kart_db, from_attributes=True)

    def bana_atananlar(self, kullanici_id: int) -> list[BanaAtananKart]:
        stmt = (
            select(KartDB, SutunDB, PanoDB)
            .join(SutunDB, KartDB.sutun_id == SutunDB.id)
            .join(PanoDB, SutunDB.pano_id == PanoDB.id)
            .where(KartDB.atanan_id == kullanici_id)
            .order_by(KartDB.son_tarih.is_(None), KartDB.son_tarih, KartDB.id)
        )
        sonuc: list[BanaAtananKart] = []
        for kart, sutun, pano in self.db.execute(stmt).all():
            temel = Kart.model_validate(kart, from_attributes=True).model_dump()
            sonuc.append(
                BanaAtananKart(**temel, pano_id=pano.id, pano_adi=pano.ad, sutun_adi=sutun.ad)
            )
        return sonuc

    def pano_sayisi(self) -> int:
        return self.db.scalar(select(func.count()).select_from(PanoDB)) or 0

    def yonetim_panolar(self, sayfa: int, boyut: int) -> list[PanoOzet]:
        stmt = select(PanoDB).order_by(PanoDB.id).limit(boyut).offset((sayfa - 1) * boyut)
        return [
            PanoOzet(
                id=p.id,
                ad=p.ad,
                sahip_adi=p.sahip.kullanici_adi,
                uye_sayisi=len(p.uyeler),
                sutun_sayisi=len(p.sutunlar),
                kart_sayisi=sum(len(s.kartlar) for s in p.sutunlar),
            )
            for p in self.db.execute(stmt).scalars()
        ]

    def yorum_listele(self, kart_db: KartDB) -> list[Yorum]:
        return [
            Yorum(
                id=y.id,
                kart_id=y.kart_id,
                yazar_id=y.yazar_id,
                yazar_adi=y.yazar.kullanici_adi,
                icerik=y.icerik,
                olusturma_zamani=y.olusturma_zamani,
            )
            for y in kart_db.yorumlar
        ]

    def yorum_ekle(self, kart_db: KartDB, veri: YorumOlustur, yazar_id: int) -> Yorum:
        yorum_db = YorumDB(
            kart_id=kart_db.id,
            yazar_id=yazar_id,
            icerik=veri.icerik,
            olusturma_zamani=datetime.now().isoformat(),
        )
        self.db.add(yorum_db)
        self.db.commit()
        self.db.refresh(yorum_db)
        return Yorum(
            id=yorum_db.id,
            kart_id=yorum_db.kart_id,
            yazar_id=yorum_db.yazar_id,
            yazar_adi=yorum_db.yazar.kullanici_adi,
            icerik=yorum_db.icerik,
            olusturma_zamani=yorum_db.olusturma_zamani,
        )

    def yorum_sil(self, yorum_db: YorumDB) -> None:
        self.db.delete(yorum_db)
        self.db.commit()
