import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import type { Pano, PanoSablonu } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';
import { panolariGetir, panoOlustur } from '../api/panolar.ts';
import { useOturum } from '../hooks/useOturum.ts';
import { useVeri } from '../hooks/useVeri.ts';
import { Yukleniyor } from '../bilesenler/Yukleniyor.tsx';
import { HataMesaji } from '../bilesenler/HataMesaji.tsx';

type PanoFiltresi = 'tumu' | 'sahip' | 'uye';

function PanoKartListesi({
  panolar,
  sahipMi,
  bosMesaj,
}: {
  panolar: Pano[];
  sahipMi: boolean;
  bosMesaj: string;
}) {
  if (panolar.length === 0) {
    return <p className="bos-bilgi">{bosMesaj}</p>;
  }
  return (
    <div className="pano-listesi">
      {panolar.map((pano) => (
        <div key={pano.id} className="pano-karti">
          <h3>
            <Link to={`/panolar/${pano.id}`}>{pano.ad}</Link>
          </h3>
          <p className="kart-meta">{sahipMi ? 'Sahibi sizsiniz' : 'Üye'}</p>
          <div className="pano-karti-baglantilar">
            <Link to={`/panolar/${pano.id}`}>Panoyu Aç</Link>
            <Link to={`/panolar/${pano.id}/ayarlar`}>Ayarlar</Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PanolarimSayfasi() {
  const { token, kullanici } = useOturum();
  const [yenileSayaci, setYenileSayaci] = useState(0);
  const [yeniAd, setYeniAd] = useState('');
  const [sablon, setSablon] = useState<PanoSablonu>('varsayilan');
  const [filtre, setFiltre] = useState<PanoFiltresi>('tumu');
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
      {durum.tur === 'basarili' &&
        (() => {
          const sahipPanolar = durum.veri.filter(
            (p) => p.sahipId === kullanici?.id,
          );
          const uyePanolar = durum.veri.filter(
            (p) => p.sahipId !== kullanici?.id,
          );

          if (durum.veri.length === 0) {
            return (
              <p className="bos-bilgi">
                Henüz üyesi olduğunuz bir pano yok. Yukarıdan yeni bir pano oluşturabilirsiniz.
              </p>
            );
          }

          return (
            <>
              <div className="pano-filtre-bar">
                <button
                  type="button"
                  className={filtre === 'tumu' ? 'pano-filtre-aktif' : 'ikincil-dugme'}
                  onClick={() => setFiltre('tumu')}
                >
                  Tümü ({durum.veri.length})
                </button>
                <button
                  type="button"
                  className={filtre === 'sahip' ? 'pano-filtre-aktif' : 'ikincil-dugme'}
                  onClick={() => setFiltre('sahip')}
                >
                  Sahibi Olduklarım ({sahipPanolar.length})
                </button>
                <button
                  type="button"
                  className={filtre === 'uye' ? 'pano-filtre-aktif' : 'ikincil-dugme'}
                  onClick={() => setFiltre('uye')}
                >
                  Üyesi Olduklarım ({uyePanolar.length})
                </button>
              </div>

              <div
                className={
                  filtre === 'tumu' ? 'pano-gruplari iki-bolum' : 'pano-gruplari'
                }
              >
                {(filtre === 'tumu' || filtre === 'sahip') && (
                  <div className="pano-grup">
                    <h3 className="pano-grup-baslik">
                      Sahibi Olduğum Panolar ({sahipPanolar.length})
                    </h3>
                    <PanoKartListesi
                      panolar={sahipPanolar}
                      sahipMi={true}
                      bosMesaj="Henüz kendi oluşturduğunuz bir pano yok."
                    />
                  </div>
                )}

                {(filtre === 'tumu' || filtre === 'uye') && (
                  <div className="pano-grup">
                    <h3 className="pano-grup-baslik">
                      Üyesi Olduğum Panolar ({uyePanolar.length})
                    </h3>
                    <PanoKartListesi
                      panolar={uyePanolar}
                      sahipMi={false}
                      bosMesaj="Başka kullanıcıların davet ettiği bir pano yok."
                    />
                  </div>
                )}
              </div>
            </>
          );
        })()}
    </section>
  );
}
