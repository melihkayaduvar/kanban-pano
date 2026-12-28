from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.veritabani import Base


class KullaniciDB(Base):
    __tablename__ = "kullanicilar"

    id: Mapped[int] = mapped_column(primary_key=True)
    kullanici_adi: Mapped[str] = mapped_column(unique=True)
    sifre_ozeti: Mapped[str]
    rol: Mapped[str] = mapped_column(default="kullanici")
    olusturma_zamani: Mapped[str]


class PanoDB(Base):
    __tablename__ = "panolar"

    id: Mapped[int] = mapped_column(primary_key=True)
    ad: Mapped[str]
    sahip_id: Mapped[int] = mapped_column(ForeignKey("kullanicilar.id"))
    olusturma_zamani: Mapped[str]

    sahip: Mapped["KullaniciDB"] = relationship()
    uyeler: Mapped[list["PanoUyeDB"]] = relationship(
        back_populates="pano", cascade="all, delete-orphan"
    )
    sutunlar: Mapped[list["SutunDB"]] = relationship(
        back_populates="pano",
        cascade="all, delete-orphan",
        order_by="SutunDB.sira",
    )


class PanoUyeDB(Base):
    __tablename__ = "pano_uyeleri"
    __table_args__ = (
        UniqueConstraint("pano_id", "kullanici_id", name="uq_pano_uye"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    pano_id: Mapped[int] = mapped_column(ForeignKey("panolar.id"))
    kullanici_id: Mapped[int] = mapped_column(ForeignKey("kullanicilar.id"))

    pano: Mapped["PanoDB"] = relationship(back_populates="uyeler")
    kullanici: Mapped["KullaniciDB"] = relationship()


class SutunDB(Base):
    __tablename__ = "sutunlar"

    id: Mapped[int] = mapped_column(primary_key=True)
    pano_id: Mapped[int] = mapped_column(ForeignKey("panolar.id"))
    ad: Mapped[str]
    sira: Mapped[int]

    pano: Mapped["PanoDB"] = relationship(back_populates="sutunlar")
    kartlar: Mapped[list["KartDB"]] = relationship(
        back_populates="sutun",
        cascade="all, delete-orphan",
        order_by="KartDB.sira",
    )


class KartDB(Base):
    __tablename__ = "kartlar"

    id: Mapped[int] = mapped_column(primary_key=True)
    sutun_id: Mapped[int] = mapped_column(ForeignKey("sutunlar.id"))
    baslik: Mapped[str]
    aciklama: Mapped[str] = mapped_column(default="")
    sira: Mapped[int]
    atanan_id: Mapped[int | None] = mapped_column(ForeignKey("kullanicilar.id"))
    son_tarih: Mapped[str | None]
    olusturan_id: Mapped[int] = mapped_column(ForeignKey("kullanicilar.id"))

    sutun: Mapped["SutunDB"] = relationship(back_populates="kartlar")
    yorumlar: Mapped[list["YorumDB"]] = relationship(
        back_populates="kart",
        cascade="all, delete-orphan",
        order_by="YorumDB.id",
    )


class YorumDB(Base):
    __tablename__ = "kart_yorumlari"

    id: Mapped[int] = mapped_column(primary_key=True)
    kart_id: Mapped[int] = mapped_column(ForeignKey("kartlar.id"))
    yazar_id: Mapped[int] = mapped_column(ForeignKey("kullanicilar.id"))
    icerik: Mapped[str]
    olusturma_zamani: Mapped[str]

    kart: Mapped["KartDB"] = relationship(back_populates="yorumlar")
    yazar: Mapped["KullaniciDB"] = relationship()
