import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import type { Pano, PanoSablonu } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';
import { panolariGetir, panoOlustur } from '../api/panolar.ts';
import { useOturum } from '../hooks/useOturum.ts';
import { useVeri } from '../hooks/useVeri.ts';
import { Yukleniyor } from '../bilesenler/Yukleniyor.tsx';
import { HataMesaji } from '../bilesenler/HataMesaji.tsx';

export function PanolarimSayfasi() {
  const { token, kullanici } = useOturum();
  const [yenileSayaci, setYenileSayaci] = useState(0);
  const [yeniAd, setYeniAd] = useState('');
  const [sablon, setSablon] = useState<PanoSablonu>('varsayilan');
  const [formHata, setFormHata] = useState<string | null>(null);
  const [olusturuluyor, setOlusturuluyor] = useState(false);

  const durum = useVeri<Pano[]>(
    (signal) => panolariGetir(token!, signal),
    [token, yenileSayaci],
  );

  async function yeniPanoEkle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temiz = yeniAd.trim();
    if (!temiz || !token) return;
    setFormHata(null);
    setOlusturuluyor(true);
    try {
      await panoOlustur(temiz, token, sablon);
      setYeniAd('');
      setSablon('varsayilan');
      setYenileSayaci((s) => s + 1);
    } catch (e) {
      setFormHata(hataMesajiCoz(e, 'Pano oluşturulamadı.'));
    } finally {
      setOlusturuluyor(false);
    }
  }

  return (
    <section className="bolum">
      <h2>Panolarım</h2>

      <form className="satir-form" onSubmit={yeniPanoEkle}>
        <label>
          Yeni pano adı
          <input
            type="text"
            value={yeniAd}
            onChange={(e) => setYeniAd(e.target.value)}
            placeholder="ör. Dönem Projesi"
            maxLength={100}
            required
          />
        </label>
        <label>
          Şablon
          <select
            value={sablon}
            onChange={(e) => setSablon(e.target.value as PanoSablonu)}
          >
            <option value="varsayilan">Varsayılan (Yapılacak / Yapılıyor / Bitti)</option>
            <option value="yazilim">Yazılım Sprint (Backlog / Geliştirme / Test / Tamamlandı)</option>
            <option value="ders">Ders Çalışma (Konular / Çalışılıyor / Tekrar / Hazır)</option>
          </select>
        </label>
        <button type="submit" disabled={olusturuluyor}>
          Pano Oluştur
        </button>
      </form>
      {formHata && <HataMesaji mesaj={formHata} />}

      {durum.tur === 'yukleniyor' && <Yukleniyor />}
      {durum.tur === 'hata' && <HataMesaji mesaj={durum.mesaj} />}
      {durum.tur === 'basarili' && (
        durum.veri.length === 0 ? (
          <p className="bos-bilgi">
            Henüz üyesi olduğunuz bir pano yok. Yukarıdan yeni bir pano oluşturabilirsiniz.
          </p>
        ) : (
          <div className="pano-listesi">
            {durum.veri.map((pano) => (
              <div key={pano.id} className="pano-karti">
                <h3>
                  <Link to={`/panolar/${pano.id}`}>{pano.ad}</Link>
                </h3>
                <p className="kart-meta">
                  {kullanici?.id === pano.sahipId ? 'Sahibi sizsiniz' : 'Üye'}
                </p>
                <div className="pano-karti-baglantilar">
                  <Link to={`/panolar/${pano.id}`}>Panoyu Aç</Link>
                  <Link to={`/panolar/${pano.id}/ayarlar`}>Ayarlar</Link>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </section>
  );
}
