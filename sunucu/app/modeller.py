from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

TARIH_DESENI = r"^\d{4}-\d{2}-\d{2}$"


class KamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class KullaniciKayit(KamelModel):
    kullanici_adi: str = Field(min_length=3, max_length=50)
    sifre: str = Field(min_length=8, max_length=72)


class Kullanici(KamelModel):
    id: int
    kullanici_adi: str
    rol: Literal["kullanici", "yonetici"]
    olusturma_zamani: str


class Token(BaseModel):
    # OAuth2 standardı gereği snake_case döner.
    access_token: str
    token_type: str = "bearer"


PanoSablonu = Literal["varsayilan", "yazilim", "ders"]


class PanoOlustur(KamelModel):
    ad: str = Field(min_length=1, max_length=100)
    sablon: PanoSablonu = "varsayilan"


class Pano(PanoOlustur):
    id: int
    sahip_id: int
    olusturma_zamani: str


class UyeEkle(KamelModel):
    kullanici_adi: str = Field(min_length=1, max_length=50)


class Uye(KamelModel):
    kullanici_id: int
    kullanici_adi: str


class SutunOlustur(KamelModel):
    ad: str = Field(min_length=1, max_length=50)


class SutunGuncelle(KamelModel):
    ad: str | None = Field(default=None, min_length=1, max_length=50)
    sira: int | None = Field(default=None, ge=0)


class Sutun(KamelModel):
    id: int
    pano_id: int
    ad: str
    sira: int


class KartOlustur(KamelModel):
    baslik: str = Field(min_length=1, max_length=200)
    aciklama: str = Field(default="", max_length=2000)
    son_tarih: str | None = Field(default=None, pattern=TARIH_DESENI)
    atanan_id: int | None = None


class KartGuncelle(KamelModel):
    baslik: str | None = Field(default=None, min_length=1, max_length=200)
    aciklama: str | None = Field(default=None, max_length=2000)
    son_tarih: str | None = Field(default=None, pattern=TARIH_DESENI)
    atanan_id: int | None = None


class KartTasi(KamelModel):
    hedef_sutun_id: int
    yeni_sira: int = Field(ge=0)


class Kart(KamelModel):
    id: int
    sutun_id: int
    baslik: str
    aciklama: str
    sira: int
    atanan_id: int | None
    son_tarih: str | None
    olusturan_id: int


class BanaAtananKart(Kart):
    pano_id: int
    pano_adi: str
    sutun_adi: str


class PanoDetay(Pano):
    uyeler: list[Uye]
    sutunlar: list[Sutun]
    kartlar: list[Kart]


class PanoOzet(KamelModel):
    id: int
    ad: str
    sahip_adi: str
    uye_sayisi: int
    sutun_sayisi: int
    kart_sayisi: int


class YorumOlustur(KamelModel):
    icerik: str = Field(min_length=1, max_length=1000)


class Yorum(KamelModel):
    id: int
    kart_id: int
    yazar_id: int
    yazar_adi: str
    icerik: str
    olusturma_zamani: str
