from sqlalchemy import func, select

from app.orm_modeller import KartDB


def test_pano_uc_varsayilan_sutunla_olusur(client, basliklar):
    cevap = client.post("/panolar", json={"ad": "Deneme"}, headers=basliklar("ayse"))
    assert cevap.status_code == 201
    detay = client.get(f"/panolar/{cevap.json()['id']}", headers=basliklar("ayse")).json()
    assert [s["ad"] for s in detay["sutunlar"]] == ["Yapılacak", "Yapılıyor", "Bitti"]
    assert [s["sira"] for s in detay["sutunlar"]] == [0, 1, 2]
    assert [u["kullaniciAdi"] for u in detay["uyeler"]] == ["ayse"]


def test_panolar_listesi_yalniz_uye_olunanlar(client, basliklar, ayse_panosu):
    assert len(client.get("/panolar", headers=basliklar("mehmet")).json()) == 1
    assert client.get("/panolar", headers=basliklar("zeynep")).json() == []


def test_uye_olmayan_panoyu_goremez_403(client, basliklar, ayse_panosu):
    cevap = client.get(f"/panolar/{ayse_panosu['id']}", headers=basliklar("zeynep"))
    assert cevap.status_code == 403


def test_olmayan_pano_404(client, basliklar):
    assert client.get("/panolar/999", headers=basliklar("ayse")).status_code == 404


def test_ayni_uye_iki_kez_eklenemez_409(client, basliklar, ayse_panosu):
    cevap = client.post(f"/panolar/{ayse_panosu['id']}/uyeler",
                        json={"kullaniciAdi": "mehmet"}, headers=basliklar("ayse"))
    assert cevap.status_code == 409


def test_olmayan_kullanici_eklenemez_404(client, basliklar, ayse_panosu):
    cevap = client.post(f"/panolar/{ayse_panosu['id']}/uyeler",
                        json={"kullaniciAdi": "hayalet"}, headers=basliklar("ayse"))
    assert cevap.status_code == 404


def test_sahip_olmayan_uye_ekleyemez_403(client, basliklar, ayse_panosu):
    cevap = client.post(f"/panolar/{ayse_panosu['id']}/uyeler",
                        json={"kullaniciAdi": "zeynep"}, headers=basliklar("mehmet"))
    assert cevap.status_code == 403


def test_sahip_kendini_cikaramaz_409(client, basliklar, kullanicilar, ayse_panosu):
    cevap = client.delete(f"/panolar/{ayse_panosu['id']}/uyeler/{kullanicilar['ayse'].id}",
                          headers=basliklar("ayse"))
    assert cevap.status_code == 409


def test_cikarilan_uye_erisemez(client, basliklar, kullanicilar, ayse_panosu):
    pano_id = ayse_panosu["id"]
    cevap = client.delete(f"/panolar/{pano_id}/uyeler/{kullanicilar['mehmet'].id}",
                          headers=basliklar("ayse"))
    assert cevap.status_code == 204
    assert client.get(f"/panolar/{pano_id}", headers=basliklar("mehmet")).status_code == 403


def test_uye_olan_ama_sahip_olmayan_silemez_403(client, basliklar, ayse_panosu):
    cevap = client.delete(f"/panolar/{ayse_panosu['id']}", headers=basliklar("mehmet"))
    assert cevap.status_code == 403


def test_yonetici_panoyu_silebilir_ve_kartlar_da_silinir(
    client, basliklar, db_fabrikasi, ayse_panosu
):
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    client.post(f"/sutunlar/{sutun_id}/kartlar", json={"baslik": "Kart"},
                headers=basliklar("ayse"))
    cevap = client.delete(f"/panolar/{ayse_panosu['id']}", headers=basliklar("yonetici"))
    assert cevap.status_code == 204
    db = db_fabrikasi()
    try:
        assert db.scalar(select(func.count()).select_from(KartDB)) == 0
    finally:
        db.close()


def test_yonetici_pano_icerigini_goremez_403(client, basliklar, ayse_panosu):
    cevap = client.get(f"/panolar/{ayse_panosu['id']}", headers=basliklar("yonetici"))
    assert cevap.status_code == 403


def test_sutun_ekleme_ve_siralama(client, basliklar, ayse_panosu):
    pano_id = ayse_panosu["id"]
    yeni = client.post(f"/panolar/{pano_id}/sutunlar", json={"ad": "Test"},
                       headers=basliklar("mehmet")).json()
    assert yeni["sira"] == 3
    client.patch(f"/sutunlar/{yeni['id']}", json={"sira": 0}, headers=basliklar("mehmet"))
    detay = client.get(f"/panolar/{pano_id}", headers=basliklar("ayse")).json()
    assert [s["ad"] for s in detay["sutunlar"]] == ["Test", "Yapılacak", "Yapılıyor", "Bitti"]
    assert [s["sira"] for s in detay["sutunlar"]] == [0, 1, 2, 3]


def test_pano_yazilim_sablonu_dort_sutunla_olusur(client, basliklar):
    cevap = client.post(
        "/panolar",
        json={"ad": "Sprint", "sablon": "yazilim"},
        headers=basliklar("ayse"),
    )
    assert cevap.status_code == 201
    detay = client.get(f"/panolar/{cevap.json()['id']}", headers=basliklar("ayse")).json()
    assert [s["ad"] for s in detay["sutunlar"]] == [
        "Backlog",
        "Geliştirme",
        "Test",
        "Tamamlandı",
    ]


def test_gecersiz_pano_sablonu_422(client, basliklar):
    cevap = client.post(
        "/panolar",
        json={"ad": "Hatalı", "sablon": "bilinmeyen"},
        headers=basliklar("ayse"),
    )
    assert cevap.status_code == 422
