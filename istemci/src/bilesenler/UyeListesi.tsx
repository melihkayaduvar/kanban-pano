import { useState, type FormEvent } from 'react';
import type { Uye } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';

interface UyeListesiProps {
  uyeler: Uye[];
  sahipId: number;
  sahipMi: boolean;
  onEkle: (kullaniciAdi: string) => Promise<void>;
  onCikar: (kullaniciId: number) => Promise<void>;
}

export function UyeListesi({
  uyeler,
  sahipId,
  sahipMi,
  onEkle,
  onCikar,
}: UyeListesiProps) {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);

  async function ekleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temiz = kullaniciAdi.trim();
    if (!temiz) return;
    setHata(null);
    setGonderiliyor(true);
    try {
      await onEkle(temiz);
      setKullaniciAdi('');
    } catch (e) {
      setHata(hataMesajiCoz(e, 'Üye eklenemedi.'));
    } finally {
      setGonderiliyor(false);
    }
  }

  async function cikarTikla(kullaniciId: number, uyeAdi: string) {
    if (!window.confirm(`"${uyeAdi}" üyesi panodan çıkarılsın mı?`)) {
      return;
    }
    setHata(null);
    try {
      await onCikar(kullaniciId);
    } catch (e) {
      setHata(hataMesajiCoz(e, 'Üye çıkarılamadı.'));
    }
  }

  return (
    <div>
      {hata && <p className="sayfa-hata">{hata}</p>}
      <ul className="duz-liste">
        {uyeler.map((uye) => (
          <li key={uye.kullaniciId} className="liste-satir">
            <span>
              {uye.kullaniciAdi}
              {uye.kullaniciId === sahipId ? ' (Sahip)' : ''}
            </span>
            {sahipMi && uye.kullaniciId !== sahipId && (
              <button
                type="button"
                className="sil-dugme"
                onClick={() => cikarTikla(uye.kullaniciId, uye.kullaniciAdi)}
              >
                Çıkar
              </button>
            )}
          </li>
        ))}
      </ul>

      {sahipMi && (
        <form className="satir-form" onSubmit={ekleSubmit}>
          <label>
            Yeni üye kullanıcı adı
            <input
              type="text"
              value={kullaniciAdi}
              onChange={(e) => setKullaniciAdi(e.target.value)}
              placeholder="ör. mehmet"
              required
            />
          </label>
          <button type="submit" disabled={gonderiliyor}>
            Üye Ekle
          </button>
        </form>
      )}
    </div>
  );
}
