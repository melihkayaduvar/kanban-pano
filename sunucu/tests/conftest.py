import os
from datetime import datetime
from pathlib import Path

os.environ.setdefault("SECRET_KEY", "test-icin-en-az-otuz-iki-baytlik-gizli-anahtar-12345")
_KANBAN_DB_ONCEDEN_VARDI = Path("kanban.db").exists()

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402
from sqlalchemy.pool import StaticPool  # noqa: E402

from app.guvenlik import sifre_ozetle, token_uret  # noqa: E402
from app.hiz_siniri import hiz_siniri_deposu  # noqa: E402
from app.main import app  # noqa: E402
from app.orm_modeller import KullaniciDB  # noqa: E402
from app.veritabani import Base, engine as uretim_engine, get_db, sqlite_yazma_kilidi_uygula  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def _uretim_veritabani_dosyasini_temizle():
    yield
    uretim_engine.dispose()
    yol = Path("kanban.db")
    if not _KANBAN_DB_ONCEDEN_VARDI and yol.exists():
        yol.unlink()


@pytest.fixture(autouse=True)
def _hiz_sinirini_sifirla():
    hiz_siniri_deposu.clear()
    yield
    hiz_siniri_deposu.clear()


@pytest.fixture
def db_fabrikasi():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    sqlite_yazma_kilidi_uygula(engine)
    Base.metadata.create_all(engine)
    yield sessionmaker(bind=engine)
    Base.metadata.drop_all(engine)


@pytest.fixture
def client(db_fabrikasi):
    def get_db_gecersiz_kil():
        db = db_fabrikasi()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = get_db_gecersiz_kil
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def kullanicilar(db_fabrikasi) -> dict[str, KullaniciDB]:
    db = db_fabrikasi()
    try:
        simdi = datetime.now().isoformat()
        hesaplar = {
            "yonetici": KullaniciDB(kullanici_adi="yonetici", rol="yonetici",
                                    sifre_ozeti=sifre_ozetle("yonetici123"),
                                    olusturma_zamani=simdi),
        }
        for ad in ("ayse", "mehmet", "zeynep"):
            hesaplar[ad] = KullaniciDB(kullanici_adi=ad, rol="kullanici",
                                       sifre_ozeti=sifre_ozetle(f"{ad}12345"),
                                       olusturma_zamani=simdi)
        db.add_all(hesaplar.values())
        db.commit()
        for k in hesaplar.values():
            db.refresh(k)
            db.expunge(k)
        return hesaplar
    finally:
        db.close()


@pytest.fixture
def basliklar(kullanicilar):
    def _uret(ad: str) -> dict[str, str]:
        return {"Authorization": f"Bearer {token_uret(kullanicilar[ad])}"}

    return _uret


@pytest.fixture
def ayse_panosu(client, basliklar, kullanicilar):
    cevap = client.post("/panolar", json={"ad": "Proje"}, headers=basliklar("ayse"))
    pano_id = cevap.json()["id"]
    client.post(f"/panolar/{pano_id}/uyeler", json={"kullaniciAdi": "mehmet"},
                headers=basliklar("ayse"))
    return client.get(f"/panolar/{pano_id}", headers=basliklar("ayse")).json()
