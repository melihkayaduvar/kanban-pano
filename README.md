# Ekip Görev Panosu (Kanban)

**Öğrenci:** Melih Kayaduvar — 439308

Web Programlama (IST4017) dönem projesi — **Proje 2: Ekip Görev Panosu (Kanban)**.
Kullanıcıların pano oluşturup ekip arkadaşlarını davet edebildiği, kartları sütunlar arasında taşıyıp yönetebildiği, yöneticinin ise tüm panoların sayısal özetini izleyip gerektiğinde müdahale edebildiği web uygulamasıdır.

## Teknoloji Yığını

- **Ön yüz (`istemci/`):** React 19, TypeScript, Vite, `react-router`, düz CSS (Flexbox & Grid)
- **Arka uç (`sunucu/`):** Python 3.12+, FastAPI, Pydantic 2 (`to_camel`), SQLAlchemy 2 (`Mapped`, `select()`), SQLite
- **Kimlik doğrulama:** `bcrypt`, `PyJWT`, OAuth2 password akışı, `pydantic-settings`
- **Test:** `pytest` + `FastAPI TestClient`, `npx tsc --noEmit`

## Kurulum

### 1. Arka Uç (`sunucu/`)

```powershell
cd sunucu
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

`.env` içindeki `SECRET_KEY` değerini kendi belirlediğiniz rastgele bir metinle değiştirin.

Tohum verisini yüklemek için (yalnız boş veritabanında çalışır):

```powershell
python -m app.tohum
```

Sunucuyu başlatmak için:

```powershell
uvicorn app.main:app --reload
```

API `http://127.0.0.1:8000`, etkileşimli OpenAPI dokümantasyonu `http://127.0.0.1:8000/docs` adresinde açılır.

### 2. Ön Yüz (`istemci/`)

Yeni bir terminalde:

```powershell
cd istemci
npm install
npm run dev
```

Uygulama varsayılan olarak `http://localhost:5173` adresinde açılır.

## Deneme Hesapları (Tohum Verisi)

`python -m app.tohum` komutu aşağıdaki 4 hesabı, 4 panoyu (Ders Çalışma şablonlu pano dahil), 16 örnek kartı ve 9 yorumu ekler:

| Rol | Kullanıcı Adı | Şifre | Not |
|---|---|---|---|
| Yönetici | `admin` | `admin1234` | Yalnız `/yonetim` özet listesini görür, pano silebilir |
| Kullanıcı (Sahip) | `melih` | `melih1234` | "Kampüs Mobil Uygulama" panosunun sahibi, "Algoritma Yarışması Organizasyonu" üyesi |
| Kullanıcı (Sahip/Üye) | `ahmet` | `ahmet1234` | "Algoritma Yarışması Organizasyonu" panosunun sahibi, "Kampüs Mobil Uygulama" üyesi |
| Kullanıcı (Yabancı) | `mehmet` | `mehmet123` | "Mehmet Tez Çalışması" özel panosunun sahibi; diğer panolara erişemez (403) |

## Testler ve Derleme Doğrulaması

Arka uç testleri (`sunucu/` içinde, `.venv` etkinken):

```powershell
pytest -v
```

Ön yüz tip kontrolü ve üretim derlemesi (`istemci/` içinde):

```powershell
npx tsc --noEmit
npm run build
```

## REST Uç Noktaları Özeti

| Metot | Yol | Erişim | Açıklama |
|---|---|---|---|
| `POST` | `/auth/kayit` | Herkes | Yeni kullanıcı kaydı (`201`, çift ad `409`) |
| `POST` | `/auth/token` | Herkes | OAuth2 form girişi, JWT döner (hız sınırlı) |
| `GET` | `/panolar` | Kullanıcı | Üyesi olduğu panolar |
| `POST` | `/panolar` | Kullanıcı | Yeni pano + şablon sütunları (`varsayilan` / `yazilim` / `ders`, `201`) |
| `GET` | `/panolar/{pano_id}` | Üye | Pano, üyeler, sütunlar ve kartlar (`403`/`404`) |
| `DELETE` | `/panolar/{pano_id}` | Sahip / Yönetici | Kademeli silme (`204`) |
| `POST` | `/panolar/{pano_id}/uyeler` | Sahip | Kullanıcı adıyla üye ekle (`404`/`409`) |
| `DELETE` | `/panolar/{pano_id}/uyeler/{uye_id}` | Sahip | Üye çıkar (`204`, sahip kendini çıkaramaz `409`) |
| `POST` | `/panolar/{pano_id}/sutunlar` | Üye | Sütun ekle (`201`) |
| `PATCH` | `/sutunlar/{sutun_id}` | Üye | Sütun adı veya sırası güncelle |
| `POST` | `/sutunlar/{sutun_id}/kartlar` | Üye | Sütunun sonuna kart ekle (`201`, yabancı atama `422`) |
| `PATCH` / `DELETE` | `/kartlar/{kart_id}` | Üye | Kart düzenle / sil |
| `PATCH` | `/kartlar/{kart_id}/tasi` | Üye | Kartı aynı veya başka sütuna taşı (tek transaction, başka pano `422`) |
| `GET` | `/kartlar/bana-atananlar` | Kullanıcı | Tüm panolarda kendine atanmış kartlar (son tarihe göre) |
| `GET` / `POST` | `/kartlar/{kart_id}/yorumlar` | Üye | Kart yorumlarını listele / yeni yorum ekle (`201`) |
| `DELETE` | `/kartlar/{kart_id}/yorumlar/{yorum_id}` | Yazar / Sahip | Yorum sil (`204`, başkası `403`) |
| `GET` | `/yonetim/panolar` | Yönetici | Sayfalı pano özet listesi + `X-Toplam-Kayit` başlığı |

## Docker Compose ile Dağıtım (E4)

Üretim benzeri ortamda arka uç (`uvicorn`), ön yüz (`nginx` + HTTPS reverse proxy + SPA fallback) ve kalıcı SQLite hacmi tek komutla ayağa kalkar:

```powershell
Copy-Item .env.example .env
powershell -ExecutionPolicy Bypass -File .\nginx\sertifika-uret.ps1
docker compose up --build -d
docker compose exec sunucu python -m app.tohum
```

`.env` içindeki `SECRET_KEY` değerini güçlü bir metinle değiştirin. Uygulama `https://localhost` adresinde açılır (`http://localhost` otomatik olarak HTTPS'e yönlendirilir). Veriyi koruyarak kapatmak için:

```powershell
docker compose down
```

Ayrıca `.github/workflows/ci.yml` dosyası her `push` ve `pull_request` işleminde arka uç testlerini (`pytest`), ön yüz tip kontrolü ile derlemesini (`tsc -b && npm run build`) ve Docker imaj derlemelerini doğrular.

## Ek Puan Özellikleri ve Nasıl Denenir

- **E2 — HTML5 Sürükle-Bırak (ek kütüphanesiz):** Pano sayfasında herhangi bir kartı fareyle tutup başka bir sütunun üzerine bırakın; ok düğmeleriyle (`← ↑ ↓ →`) aynı iyimser güncelleme akışını kullanır.
- **E4 — `docker compose` ile Dağıtım:** Yukarıdaki komutlarla `sunucu` + `nginx` arkasında derlenmiş `istemci` + kalıcı `veri` hacmi (`/uygulama/veri/kanban.db`) tek komutla çalışır; ayrıca GitHub Actions CI iş akışı dahildir.
- **E5 — Veritabanı Düzeyi Bileşik Kısıt:** `pano_uyeleri` tablosunda `UniqueConstraint("pano_id", "kullanici_id")` tanımlıdır (`sunucu/app/orm_modeller.py`); eşzamanlı isteklerde oluşan `IntegrityError` yakalanıp `409` döndürülür.
- **Ek Özellikler:**
  - **Pano Şablonları:** Yeni pano oluştururken `Varsayılan`, `Yazılım Sprint` veya `Ders Çalışma` sütun şablonları seçilebilir.
  - **Kart Yorumları:** Pano üyeleri kartlara yorum ekleyip okuyabilir; yorumlar yalnız yazar veya pano sahibi tarafından silinebilir (`cascade` ile kart silinince temizlenir).
  - **Panolarım Görünümü ve Silme Onayları:** Panolar `Tümü / Sahibi Olduklarım / Üyesi Olduklarım` filtresiyle iki ayrı bölümde listelenir; tüm silme ve üye çıkarma işlemlerinde onay penceresi gösterilir.

## Bilinen Eksikler / Planlanan Güncellemeler

- WebSocket ile canlı pano senkronizasyonu (E1) ve denetim izi yan paneli (E3) henüz eklenmemiştir.
