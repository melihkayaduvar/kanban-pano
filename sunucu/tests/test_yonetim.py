def test_normal_kullanici_yonetim_403(client, basliklar):
    assert client.get("/yonetim/panolar", headers=basliklar("ayse")).status_code == 403


def test_yonetici_ozet_ve_toplam_basligi(client, basliklar, ayse_panosu):
    client.post("/panolar", json={"ad": "İkinci"}, headers=basliklar("zeynep"))
    cevap = client.get("/yonetim/panolar?boyut=1", headers=basliklar("yonetici"))
    assert cevap.status_code == 200
    assert cevap.headers["x-toplam-kayit"] == "2"
    ozet = cevap.json()
    assert len(ozet) == 1
    assert ozet[0]["sahipAdi"] == "ayse"
    assert ozet[0]["uyeSayisi"] == 2
    assert ozet[0]["sutunSayisi"] == 3
