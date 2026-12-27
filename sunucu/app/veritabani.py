from collections.abc import Generator

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.ayarlar import get_ayarlar


def sqlite_yazma_kilidi_uygula(engine_nesnesi: Engine) -> None:
    @event.listens_for(engine_nesnesi, "connect")
    def _otomatik_baslatmayi_kapat(dbapi_baglanti, _kayit):
        dbapi_baglanti.isolation_level = None

    # Eşzamanlı yazmalarda kilidi transaction başında alır.
    @event.listens_for(engine_nesnesi, "begin")
    def _begin_immediate_gonder(baglanti):
        baglanti.exec_driver_sql("BEGIN IMMEDIATE")


engine = create_engine(f"sqlite:///{get_ayarlar().veritabani_yolu}", echo=False)
sqlite_yazma_kilidi_uygula(engine)


class Base(DeclarativeBase):
    pass


SessionLocal = sessionmaker(bind=engine)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
