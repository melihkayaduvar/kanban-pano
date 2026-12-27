from datetime import datetime

from sqlalchemy import select

from app.guvenlik import sifre_ozetle
from app.orm_modeller import KartDB, KullaniciDB, PanoDB, PanoUyeDB, SutunDB
from app.veritabani import Base, SessionLocal, engine


def tohum_verisi_ekle() -> None:
    db = SessionLocal()
    try:
        if db.execute(select(KullaniciDB)).scalars().first() is not None:
            print("Veritabanında zaten veri var, tohumlama ATLANDI.")
            return

        simdi = datetime.now().isoformat()

        def kullanici(ad: str, sifre: str, rol: str = "kullanici") -> KullaniciDB:
            return KullaniciDB(
                kullanici_adi=ad,
                sifre_ozeti=sifre_ozetle(sifre),
                rol=rol,
                olusturma_zamani=simdi,
            )

        yonetici = kullanici("yonetici", "yonetici123", "yonetici")
        ayse = kullanici("ayse", "ayse12345")
        mehmet = kullanici("mehmet", "mehmet123")
        zeynep = kullanici("zeynep", "zeynep123")
        can = kullanici("can", "can123456")
        db.add_all([yonetici, ayse, mehmet, zeynep, can])
        db.flush()

        pano1 = PanoDB(
            ad="Web Programlama Dönem Projesi",
            sahip_id=ayse.id,
            olusturma_zamani=simdi,
        )
        pano1.uyeler = [
            PanoUyeDB(kullanici_id=ayse.id),
            PanoUyeDB(kullanici_id=mehmet.id),
            PanoUyeDB(kullanici_id=can.id),
        ]
        p1_yapilacak = SutunDB(ad="Yapılacak", sira=0)
        p1_yapiliyor = SutunDB(ad="Yapılıyor", sira=1)
        p1_bitti = SutunDB(ad="Bitti", sira=2)
        pano1.sutunlar = [p1_yapilacak, p1_yapiliyor, p1_bitti]

        p1_yapilacak.kartlar = [
            KartDB(
                baslik="Docker Compose dağıtımını doğrula",
                aciklama="nginx reverse proxy ve kalıcı SQLite hacmi kontrolü",
                sira=0,
                atanan_id=can.id,
                son_tarih="2026-12-22",
                olusturan_id=ayse.id,
            ),
            KartDB(
                baslik="README kurulum adımlarını güncelle",
                aciklama="Sıfırdan kurulum ve tohum hesapları kontrol edilecek",
                sira=1,
                atanan_id=ayse.id,
                son_tarih="2026-12-10",
                olusturan_id=mehmet.id,
            ),
            KartDB(
                baslik="Hızlı arama süzgeci değerlendirmesi",
                aciklama="Atanan kişiye göre filtreleme testi",
                sira=2,
                atanan_id=None,
                son_tarih="2026-12-28",
                olusturan_id=ayse.id,
            ),
        ]
        p1_yapiliyor.kartlar = [
            KartDB(
                baslik="Kart taşıma iyimser güncelleme",
                aciklama="PATCH /kartlar/{id}/tasi hata verirse önceki duruma dönüş",
                sira=0,
                atanan_id=ayse.id,
                son_tarih="2026-12-18",
                olusturan_id=ayse.id,
            ),
            KartDB(
                baslik="Pytest yetki testlerini genişlet",
                aciklama="401, 403, 404, 409 ve çapraz pano 422 senaryoları",
                sira=1,
                atanan_id=mehmet.id,
                son_tarih="2026-12-12",
                olusturan_id=mehmet.id,
            ),
        ]
        p1_bitti.kartlar = [
            KartDB(
                baslik="ORM modelleri ve kademeli silme",
                aciklama="Pano -> Sütun -> Kart ilişkileri ve UniqueConstraint",
                sira=0,
                atanan_id=mehmet.id,
                son_tarih="2026-12-05",
                olusturan_id=ayse.id,
            ),
            KartDB(
                baslik="JWT giriş ve kayıt akışı",
                aciklama="bcrypt özetleme, PyJWT ve OAuth2 password akışı",
                sira=1,
                atanan_id=can.id,
                son_tarih="2026-12-08",
                olusturan_id=ayse.id,
            ),
        ]

        pano2 = PanoDB(
            ad="Bölüm Seminer Hazırlığı",
            sahip_id=mehmet.id,
            olusturma_zamani=simdi,
        )
        pano2.uyeler = [
            PanoUyeDB(kullanici_id=mehmet.id),
            PanoUyeDB(kullanici_id=ayse.id),
        ]
        p2_yapilacak = SutunDB(ad="Yapılacak", sira=0)
        p2_yapiliyor = SutunDB(ad="Yapılıyor", sira=1)
        p2_bitti = SutunDB(ad="Bitti", sira=2)
        pano2.sutunlar = [p2_yapilacak, p2_yapiliyor, p2_bitti]

        p2_yapilacak.kartlar = [
            KartDB(
                baslik="Sunum slaytlarını hazırla",
                aciklama="Mimari şema ve API uç noktaları bölümü",
                sira=0,
                atanan_id=ayse.id,
                son_tarih="2026-12-25",
                olusturan_id=mehmet.id,
            ),
        ]
        p2_yapiliyor.kartlar = [
            KartDB(
                baslik="Salon rezervasyonu onayı",
                aciklama="Dekanlık ile saat teyidi",
                sira=0,
                atanan_id=mehmet.id,
                son_tarih="2026-12-16",
                olusturan_id=mehmet.id,
            ),
        ]
        p2_bitti.kartlar = [
            KartDB(
                baslik="Konuşmacı listesini belirle",
                aciklama="3 mezun yazılım geliştirici onaylandı",
                sira=0,
                atanan_id=ayse.id,
                son_tarih="2026-12-01",
                olusturan_id=mehmet.id,
            ),
        ]

        pano3 = PanoDB(
            ad="Zeynep Kişisel Çalışma Panosu",
            sahip_id=zeynep.id,
            olusturma_zamani=simdi,
        )
        pano3.uyeler = [PanoUyeDB(kullanici_id=zeynep.id)]
        p3_yapilacak = SutunDB(ad="Yapılacak", sira=0)
        p3_yapiliyor = SutunDB(ad="Yapılıyor", sira=1)
        p3_bitti = SutunDB(ad="Bitti", sira=2)
        pano3.sutunlar = [p3_yapilacak, p3_yapiliyor, p3_bitti]
        p3_yapilacak.kartlar = [
            KartDB(
                baslik="Veritabanı final tekrarı",
                aciklama="Normalizasyon ve indeksleme notları",
                sira=0,
                atanan_id=zeynep.id,
                son_tarih="2026-12-29",
                olusturan_id=zeynep.id,
            ),
        ]

        db.add_all([pano1, pano2, pano3])
        db.commit()
        print("5 kullanıcı, 3 pano ve 11 örnek kart eklendi.")
    finally:
        db.close()


if __name__ == "__main__":
    Base.metadata.create_all(engine)
    tohum_verisi_ekle()
