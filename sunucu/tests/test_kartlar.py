def _kart_ekle(client, basliklar, sutun_id, baslik, kim="ayse", **ek):
    cevap = client.post(f"/sutunlar/{sutun_id}/kartlar", json={"baslik": baslik, **ek},
                        headers=basliklar(kim))
    assert cevap.status_code == 201, cevap.text
    return cevap.json()


def _sutun_kartlari(client, basliklar, pano_id, sutun_id):
    detay = client.get(f"/panolar/{pano_id}", headers=basliklar("ayse")).json()
    kartlar = [k for k in detay["kartlar"] if k["sutunId"] == sutun_id]
    return sorted(kartlar, key=lambda k: k["sira"])


def test_kart_sona_eklenir(client, basliklar, ayse_panosu):
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    a = _kart_ekle(client, basliklar, sutun_id, "A")
    b = _kart_ekle(client, basliklar, sutun_id, "B", kim="mehmet")
    assert (a["sira"], b["sira"]) == (0, 1)


def test_uye_olmayana_atama_422(client, basliklar, kullanicilar, ayse_panosu):
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    cevap = client.post(f"/sutunlar/{sutun_id}/kartlar",
                        json={"baslik": "X", "atananId": kullanicilar["zeynep"].id},
                        headers=basliklar("ayse"))
    assert cevap.status_code == 422


def test_gecersiz_son_tarih_422(client, basliklar, ayse_panosu):
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    cevap = client.post(f"/sutunlar/{sutun_id}/kartlar",
                        json={"baslik": "X", "sonTarih": "20-12-2026"},
                        headers=basliklar("ayse"))
    assert cevap.status_code == 422


def test_ayni_sutunda_tasima_siralari_bosluksuz(client, basliklar, ayse_panosu):
    pano_id = ayse_panosu["id"]
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    a, b, c = (_kart_ekle(client, basliklar, sutun_id, ad) for ad in "ABC")
    cevap = client.patch(f"/kartlar/{c['id']}/tasi",
                         json={"hedefSutunId": sutun_id, "yeniSira": 0},
                         headers=basliklar("mehmet"))
    assert cevap.status_code == 200
    kartlar = _sutun_kartlari(client, basliklar, pano_id, sutun_id)
    assert [k["baslik"] for k in kartlar] == ["C", "A", "B"]
    assert [k["sira"] for k in kartlar] == [0, 1, 2]


def test_baska_sutuna_tasima_iki_sutun_da_bosluksuz(client, basliklar, ayse_panosu):
    pano_id = ayse_panosu["id"]
    kaynak_id = ayse_panosu["sutunlar"][0]["id"]
    hedef_id = ayse_panosu["sutunlar"][2]["id"]
    a, b, c = (_kart_ekle(client, basliklar, kaynak_id, ad) for ad in "ABC")
    _kart_ekle(client, basliklar, hedef_id, "X")

    cevap = client.patch(f"/kartlar/{b['id']}/tasi",
                         json={"hedefSutunId": hedef_id, "yeniSira": 0},
                         headers=basliklar("ayse"))
    assert cevap.status_code == 200
    kaynak = _sutun_kartlari(client, basliklar, pano_id, kaynak_id)
    hedef = _sutun_kartlari(client, basliklar, pano_id, hedef_id)
    assert [(k["baslik"], k["sira"]) for k in kaynak] == [("A", 0), ("C", 1)]
    assert [(k["baslik"], k["sira"]) for k in hedef] == [("B", 0), ("X", 1)]


def test_baska_panonun_sutununa_tasima_422(client, basliklar, ayse_panosu):
    kart = _kart_ekle(client, basliklar, ayse_panosu["sutunlar"][0]["id"], "Sır")
    mehmet_pano = client.post("/panolar", json={"ad": "Mehmet"}, headers=basliklar("mehmet"))
    mehmet_detay = client.get(f"/panolar/{mehmet_pano.json()['id']}",
                              headers=basliklar("mehmet")).json()
    cevap = client.patch(f"/kartlar/{kart['id']}/tasi",
                         json={"hedefSutunId": mehmet_detay["sutunlar"][0]["id"], "yeniSira": 0},
                         headers=basliklar("mehmet"))
    assert cevap.status_code == 422


def test_uye_olmayan_kart_duzenleyemez_403(client, basliklar, ayse_panosu):
    kart = _kart_ekle(client, basliklar, ayse_panosu["sutunlar"][0]["id"], "Kart")
    cevap = client.patch(f"/kartlar/{kart['id']}", json={"baslik": "Ele geçirildi"},
                         headers=basliklar("zeynep"))
    assert cevap.status_code == 403


def test_kart_guncelleme_ve_atama_kaldirma(client, basliklar, kullanicilar, ayse_panosu):
    kart = _kart_ekle(client, basliklar, ayse_panosu["sutunlar"][0]["id"], "Kart",
                      atananId=kullanicilar["mehmet"].id)
    cevap = client.patch(f"/kartlar/{kart['id']}", json={"aciklama": "Yeni", "atananId": None},
                         headers=basliklar("ayse"))
    assert cevap.status_code == 200
    assert cevap.json()["aciklama"] == "Yeni"
    assert cevap.json()["atananId"] is None
    assert cevap.json()["baslik"] == "Kart"


def test_kart_silinince_siralar_bosluksuz(client, basliklar, ayse_panosu):
    pano_id = ayse_panosu["id"]
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    a, b, c = (_kart_ekle(client, basliklar, sutun_id, ad) for ad in "ABC")
    assert client.delete(f"/kartlar/{a['id']}", headers=basliklar("ayse")).status_code == 204
    kartlar = _sutun_kartlari(client, basliklar, pano_id, sutun_id)
    assert [(k["baslik"], k["sira"]) for k in kartlar] == [("B", 0), ("C", 1)]


def test_bana_atananlar_son_tarihe_gore(client, basliklar, kullanicilar, ayse_panosu):
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    mehmet_id = kullanicilar["mehmet"].id
    _kart_ekle(client, basliklar, sutun_id, "Tarihsiz", atananId=mehmet_id)
    _kart_ekle(client, basliklar, sutun_id, "Geç", atananId=mehmet_id, sonTarih="2026-12-30")
    _kart_ekle(client, basliklar, sutun_id, "Erken", atananId=mehmet_id, sonTarih="2026-12-01")
    _kart_ekle(client, basliklar, sutun_id, "Ayşe'nin")

    cevap = client.get("/kartlar/bana-atananlar", headers=basliklar("mehmet"))
    assert cevap.status_code == 200
    assert [k["baslik"] for k in cevap.json()] == ["Erken", "Geç", "Tarihsiz"]
    assert cevap.json()[0]["panoAdi"] == "Proje"


def test_kart_yorum_ekle_listele_ve_silme_yetkisi(client, basliklar, ayse_panosu):
    sutun_id = ayse_panosu["sutunlar"][0]["id"]
    kart = _kart_ekle(client, basliklar, sutun_id, "Yorumlu kart")

    y1 = client.post(
        f"/kartlar/{kart['id']}/yorumlar",
        json={"icerik": "İlk not"},
        headers=basliklar("mehmet"),
    )
    assert y1.status_code == 201
    assert y1.json()["yazarAdi"] == "mehmet"

    y2 = client.post(
        f"/kartlar/{kart['id']}/yorumlar",
        json={"icerik": "Sahip notu"},
        headers=basliklar("ayse"),
    )
    assert y2.status_code == 201

    assert client.get(f"/kartlar/{kart['id']}/yorumlar", headers=basliklar("zeynep")).status_code == 403

    liste = client.get(f"/kartlar/{kart['id']}/yorumlar", headers=basliklar("ayse"))
    assert liste.status_code == 200
    assert [y["icerik"] for y in liste.json()] == ["İlk not", "Sahip notu"]

    # Üye, başkasının yorumunu silemez (403); sahip silebilir (204).
    assert client.delete(
        f"/kartlar/{kart['id']}/yorumlar/{y2.json()['id']}",
        headers=basliklar("mehmet"),
    ).status_code == 403
    assert client.delete(
        f"/kartlar/{kart['id']}/yorumlar/{y1.json()['id']}",
        headers=basliklar("ayse"),
    ).status_code == 204
