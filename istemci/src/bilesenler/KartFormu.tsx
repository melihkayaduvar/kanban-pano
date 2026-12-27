import { useState, type FormEvent } from 'react';
import type { Kart, KartOlusturGirdisi, Uye } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';

interface KartFormuProps {
  uyeler: Uye[];
  baslangic?: Kart;
  onKaydet: (girdi: KartOlusturGirdisi) => Promise<void>;
  onIptal: () => void;
}

export function KartFormu({
  uyeler,
  baslangic,
  onKaydet,
  onIptal,
}: KartFormuProps) {
  const [baslik, setBaslik] = useState(baslangic?.baslik ?? '');
  const [aciklama, setAciklama] = useState(baslangic?.aciklama ?? '');
  const [sonTarih, setSonTarih] = useState(baslangic?.sonTarih ?? '');
  const [atananId, setAtananId] = useState(
    baslangic?.atananId != null ? String(baslangic.atananId) : '',
  );
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);

  async function submitEt(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temizBaslik = baslik.trim();
    if (!temizBaslik) {
      setHata('Kart başlığı boş olamaz.');
      return;
    }
    setHata(null);
    setGonderiliyor(true);
    try {
      await onKaydet({
        baslik: temizBaslik,
        aciklama: aciklama.trim(),
        sonTarih: sonTarih ? sonTarih : null,
        atananId: atananId ? Number(atananId) : null,
      });
    } catch (e) {
      setHata(hataMesajiCoz(e, 'Kart kaydedilemedi.'));
    } finally {
      setGonderiliyor(false);
    }
  }

  return (
    <form className="kart-formu" onSubmit={submitEt}>
      <label>
        Başlık
        <input
          type="text"
          value={baslik}
          onChange={(e) => setBaslik(e.target.value)}
          maxLength={200}
          required
        />
      </label>
      <label>
        Açıklama
        <textarea
          rows={2}
          value={aciklama}
          onChange={(e) => setAciklama(e.target.value)}
          maxLength={2000}
        />
      </label>
      <label>
        Son tarih
        <input
          type="date"
          value={sonTarih}
          onChange={(e) => setSonTarih(e.target.value)}
        />
      </label>
      <label>
        Atanan kişi
        <select value={atananId} onChange={(e) => setAtananId(e.target.value)}>
          <option value="">Atanmadı</option>
          {uyeler.map((u) => (
            <option key={u.kullaniciId} value={u.kullaniciId}>
              {u.kullaniciAdi}
            </option>
          ))}
        </select>
      </label>
      {hata && <p className="hata">{hata}</p>}
      <div className="form-dugmeler">
        <button type="submit" disabled={gonderiliyor}>
          {baslangic ? 'Güncelle' : 'Ekle'}
        </button>
        <button type="button" className="ikincil-dugme" onClick={onIptal}>
          İptal
        </button>
      </div>
    </form>
  );
}
