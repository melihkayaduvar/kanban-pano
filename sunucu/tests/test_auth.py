def test_kayit_201_ve_sifre_donmez(client):
    cevap = client.post("/auth/kayit", json={"kullaniciAdi": "ali", "sifre": "ali123456"})
    assert cevap.status_code == 201
    govde = cevap.json()
    assert govde["kullaniciAdi"] == "ali"
    assert govde["rol"] == "kullanici"
    assert "sifre" not in govde and "sifreOzeti" not in govde


def test_ayni_kullanici_adi_409(client, kullanicilar):
    cevap = client.post("/auth/kayit", json={"kullaniciAdi": "ayse", "sifre": "baskasifre1"})
    assert cevap.status_code == 409


def test_kisa_sifre_422(client):
    cevap = client.post("/auth/kayit", json={"kullaniciAdi": "veli", "sifre": "123"})
    assert cevap.status_code == 422


def test_yanlis_sifre_401(client, kullanicilar):
    cevap = client.post("/auth/token", data={"username": "ayse", "password": "yanlis-sifre"})
    assert cevap.status_code == 401


def test_giris_ve_token_ile_istek(client, kullanicilar):
    cevap = client.post("/auth/token", data={"username": "ayse", "password": "ayse12345"})
    assert cevap.status_code == 200
    token = cevap.json()["access_token"]
    liste = client.get("/panolar", headers={"Authorization": f"Bearer {token}"})
    assert liste.status_code == 200


def test_tokensiz_istek_401(client):
    assert client.get("/panolar").status_code == 401


def test_bozuk_token_401(client):
    cevap = client.get("/panolar", headers={"Authorization": "Bearer bozuk.token.degeri"})
    assert cevap.status_code == 401
