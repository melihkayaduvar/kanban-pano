from datetime import datetime

from sqlalchemy import select

from app.guvenlik import sifre_ozetle
from app.orm_modeller import KartDB, KullaniciDB, PanoDB, PanoUyeDB, SutunDB, YorumDB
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

        admin = kullanici("admin", "admin1234", "yonetici")
        melih = kullanici("melih", "melih1234")
        ahmet = kullanici("ahmet", "ahmet1234")
        mehmet = kullanici("mehmet", "mehmet123")
        db.add_all([admin, melih, ahmet, mehmet])
        db.flush()

        pano1 = PanoDB(
            ad="Kampüs Mobil Uygulama",
            sahip_id=melih.id,
            olusturma_zamani=simdi,
        )
        pano1.uyeler = [
            PanoUyeDB(kullanici_id=melih.id),
            PanoUyeDB(kullanici_id=ahmet.id),
        ]
        p1_yapilacak = SutunDB(ad="Yapılacak", sira=0)
        p1_yapiliyor = SutunDB(ad="Yapılıyor", sira=1)
        p1_bitti = SutunDB(ad="Bitti", sira=2)
        pano1.sutunlar = [p1_yapilacak, p1_yapiliyor, p1_bitti]

        p1_yapilacak.kartlar = [
            KartDB(
                baslik="Bildirim izinleri testi",
                aciklama="Android ve iOS bildirim kanalları ile sessiz saat kontrolü",
                sira=0,
                atanan_id=ahmet.id,
                son_tarih="2027-01-08",
                olusturan_id=melih.id,
            ),
            KartDB(
                baslik="Kampüs harita görünümü",
                aciklama="Fakülte binaları, duraklar ve ring hatları için etkileşimli harita",
                sira=1,
                atanan_id=None,
                son_tarih="2027-01-15",
                olusturan_id=ahmet.id,
            ),
            KartDB(
                baslik="SQLite önbellek katmanı",
                aciklama="Çevrimdışı erişim için yerel ders ve yemekhane verisi saklama",
                sira=2,
                atanan_id=ahmet.id,
                son_tarih="2026-12-24",
                olusturan_id=melih.id,
            ),
        ]
        p1_yapiliyor.kartlar = [
            KartDB(
                baslik="Yemekhane menü API'si",
                aciklama="Günlük öğle ve akşam menülerini çeken uç nokta ve hata yönetimi",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2026-12-20",
                olusturan_id=melih.id,
            ),
            KartDB(
                baslik="Ders programı ekranı",
                aciklama="Haftalık tablo görünümü ve derslik değişikliği vurgusu",
                sira=1,
                atanan_id=ahmet.id,
                son_tarih="2027-01-05",
                olusturan_id=melih.id,
            ),
        ]
        p1_bitti.kartlar = [
            KartDB(
                baslik="Oturum yenileme akışı",
                aciklama="Süresi dolan erişim belirteçlerinin otomatik yenilenmesi",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2026-12-12",
                olusturan_id=melih.id,
            ),
            KartDB(
                baslik="Ekran taslakları",
                aciklama="Giriş, ana akış ve profil ekranlarının arayüz prototipleri",
                sira=1,
                atanan_id=ahmet.id,
                son_tarih="2026-12-06",
                olusturan_id=melih.id,
            ),
        ]

        pano2 = PanoDB(
            ad="Algoritma Yarışması Organizasyonu",
            sahip_id=ahmet.id,
            olusturma_zamani=simdi,
        )
        pano2.uyeler = [
            PanoUyeDB(kullanici_id=ahmet.id),
            PanoUyeDB(kullanici_id=melih.id),
        ]
        p2_yapilacak = SutunDB(ad="Yapılacak", sira=0)
        p2_yapiliyor = SutunDB(ad="Yapılıyor", sira=1)
        p2_bitti = SutunDB(ad="Bitti", sira=2)
        pano2.sutunlar = [p2_yapilacak, p2_yapiliyor, p2_bitti]

        p2_yapilacak.kartlar = [
            KartDB(
                baslik="Ödül ve sertifika baskısı",
                aciklama="Dereceye giren takımlar için katılım belgeleri ve plaket siparişi",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2027-01-18",
                olusturan_id=ahmet.id,
            ),
        ]
        p2_yapiliyor.kartlar = [
            KartDB(
                baslik="Yarışma soru seti incelemesi",
                aciklama="Zorluk dengesi, sınır değer testleri ve zaman kısıtı doğrulaması",
                sira=0,
                atanan_id=ahmet.id,
                son_tarih="2026-12-26",
                olusturan_id=ahmet.id,
            ),
        ]
        p2_bitti.kartlar = [
            KartDB(
                baslik="Başvuru formu ve takım kayıtları",
                aciklama="Üçer kişilik takım kuralları ve duyuru metni yayınlandı",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2026-12-14",
                olusturan_id=ahmet.id,
            ),
        ]

        pano3 = PanoDB(
            ad="Mehmet Tez Çalışması",
            sahip_id=mehmet.id,
            olusturma_zamani=simdi,
        )
        pano3.uyeler = [PanoUyeDB(kullanici_id=mehmet.id)]
        p3_yapilacak = SutunDB(ad="Yapılacak", sira=0)
        p3_yapiliyor = SutunDB(ad="Yapılıyor", sira=1)
        p3_bitti = SutunDB(ad="Bitti", sira=2)
        pano3.sutunlar = [p3_yapilacak, p3_yapiliyor, p3_bitti]

        p3_yapilacak.kartlar = [
            KartDB(
                baslik="Deney bulguları ve grafikler",
                aciklama="Karşılaştırmalı doğruluk tabloları ve gecikme ölçümlerinin çizimi",
                sira=0,
                atanan_id=mehmet.id,
                son_tarih="2027-01-22",
                olusturan_id=mehmet.id,
            ),
        ]
        p3_yapiliyor.kartlar = [
            KartDB(
                baslik="Literatür taraması bölümü",
                aciklama="Son beş yıldaki dağıtık önbellekleme makalelerinin özetlenmesi",
                sira=0,
                atanan_id=mehmet.id,
                son_tarih="2026-12-23",
                olusturan_id=mehmet.id,
            ),
        ]

        pano4 = PanoDB(
            ad="Final Sınavı Çalışma Planı",
            sahip_id=melih.id,
            olusturma_zamani=simdi,
        )
        pano4.uyeler = [
            PanoUyeDB(kullanici_id=melih.id),
            PanoUyeDB(kullanici_id=ahmet.id),
        ]
        p4_konular = SutunDB(ad="Konular", sira=0)
        p4_calisiliyor = SutunDB(ad="Çalışılıyor", sira=1)
        p4_tekrar = SutunDB(ad="Tekrar", sira=2)
        p4_hazir = SutunDB(ad="Hazır", sira=3)
        pano4.sutunlar = [p4_konular, p4_calisiliyor, p4_tekrar, p4_hazir]

        p4_konular.kartlar = [
            KartDB(
                baslik="Docker Compose ve Nginx yapılandırması",
                aciklama="Çok aşamalı build, reverse proxy ve kalıcı hacim notları",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2027-01-12",
                olusturan_id=melih.id,
            ),
        ]
        p4_calisiliyor.kartlar = [
            KartDB(
                baslik="SQLAlchemy 2 ilişkileri ve transaction",
                aciklama="BEGIN IMMEDIATE, cascade silme ve UniqueConstraint soruları",
                sira=0,
                atanan_id=ahmet.id,
                son_tarih="2027-01-06",
                olusturan_id=melih.id,
            ),
        ]
        p4_tekrar.kartlar = [
            KartDB(
                baslik="JWT, bcrypt ve OAuth2 akışı",
                aciklama="401 ve 403 ayrımı ile hız sınırlama örnekleri",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2027-01-09",
                olusturan_id=melih.id,
            ),
        ]
        p4_hazir.kartlar = [
            KartDB(
                baslik="React Context ve useReducer",
                aciklama="İyimser güncelleme ve geri alma (rollback) akışı",
                sira=0,
                atanan_id=melih.id,
                son_tarih="2026-12-27",
                olusturan_id=ahmet.id,
            ),
        ]

        db.add_all([pano1, pano2, pano3, pano4])
        db.flush()

        db.add_all([
            YorumDB(
                kart_id=p1_yapilacak.kartlar[0].id,
                yazar_id=melih.id,
                icerik="Android 13+ üzerinde bildirim izni diyalogu ilk açılışta istenmeli.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p1_yapilacak.kartlar[2].id,
                yazar_id=ahmet.id,
                icerik="Çevrimdışı modda son 7 günün yemek listesini önbellekte tutalım.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p1_yapiliyor.kartlar[0].id,
                yazar_id=ahmet.id,
                icerik="JSON yanıt formatını kontrol ettim, tarih alanı ISO biçiminde geliyor.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p1_yapiliyor.kartlar[0].id,
                yazar_id=melih.id,
                icerik="Teşekkürler, hata durumunu da ekleyip teste çekiyorum.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p1_yapiliyor.kartlar[1].id,
                yazar_id=melih.id,
                icerik="Derslik değişen saatleri hafif kenarlıkla belirginleştirelim.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p2_yapiliyor.kartlar[0].id,
                yazar_id=melih.id,
                icerik="3. sorunun zaman sınırını 2 saniyeye çıkarmak daha dengeli olur.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p2_yapiliyor.kartlar[0].id,
                yazar_id=ahmet.id,
                icerik="Katılıyorum, test girdilerini de buna göre güncelledim.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p3_yapiliyor.kartlar[0].id,
                yazar_id=mehmet.id,
                icerik="2024 ve 2025 konferans bildirilerini tabloya ekledim.",
                olusturma_zamani=simdi,
            ),
            YorumDB(
                kart_id=p4_calisiliyor.kartlar[0].id,
                yazar_id=melih.id,
                icerik="Çıkmış quiz sorularındaki transaction örneklerini de ekleyelim.",
                olusturma_zamani=simdi,
            ),
        ])
        db.commit()
        print("4 kullanıcı, 4 pano, 16 örnek kart ve 9 yorum eklendi.")
    finally:
        db.close()


if __name__ == "__main__":
    Base.metadata.create_all(engine)
    tohum_verisi_ekle()
