import { useState } from 'react';
import { hataMesajiCoz } from '../api/istemci.ts';
import {
  panoSil,
  yonetimPanolariGetir,
  type YonetimPanoSayfasi,
} from '../api/panolar.ts';
import { useOturum } from '../hooks/useOturum.ts';
import { useVeri } from '../hooks/useVeri.ts';
import { Yukleniyor } from '../bilesenler/Yukleniyor.tsx';
import { HataMesaji } from '../bilesenler/HataMesaji.tsx';

const SAYFA_BOYUTU = 10;

export function YonetimPaneli() {
  const { token } = useOturum();
  const [sayfa, setSayfa] = useState(1);
  const [yenileSayaci, setYenileSayaci] = useState(0);
  const [silmeHatasi, setSilmeHatasi] = useState<string | null>(null);

  const durum = useVeri<YonetimPanoSayfasi>(
    (signal) => yonetimPanolariGetir(sayfa, SAYFA_BOYUTU, token!, signal),
    [sayfa, token, yenileSayaci],
  );

  async function silTikla(panoId: number, panoAdi: string) {
    if (!token) return;
    if (!window.confirm(`"${panoAdi}" panosu silinsin mi?`)) {
      return;
    }
    setSilmeHatasi(null);
    try {
      await panoSil(panoId, token);
      setYenileSayaci((s) => s + 1);
    } catch (e) {
      setSilmeHatasi(hataMesajiCoz(e, 'Pano silinemedi.'));
    }
  }

  return (
    <section className="bolum">
      <h2>Yönetim Paneli — Pano Özeti</h2>
      <p>
        Yönetici yalnız sayısal özeti görür, pano içeriğini düzenlemez.
      </p>

      {silmeHatasi && <HataMesaji mesaj={silmeHatasi} />}
      {durum.tur === 'yukleniyor' && <Yukleniyor />}
      {durum.tur === 'hata' && <HataMesaji mesaj={durum.mesaj} />}
      {durum.tur === 'basarili' && (
        durum.veri.panolar.length === 0 ? (
          <p className="bos-bilgi">Kayıtlı pano bulunmuyor.</p>
        ) : (
          <>
            <p className="kart-meta">Toplam pano: {durum.veri.toplamKayit}</p>
            <table className="yonetim-tablo">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Pano Adı</th>
                  <th>Sahip</th>
                  <th>Üye</th>
                  <th>Sütun</th>
                  <th>Kart</th>
                  <th>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {durum.veri.panolar.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.ad}</td>
                    <td>{p.sahipAdi}</td>
                    <td>{p.uyeSayisi}</td>
                    <td>{p.sutunSayisi}</td>
                    <td>{p.kartSayisi}</td>
                    <td>
                      <button
                        type="button"
                        className="sil-dugme"
                        onClick={() => silTikla(p.id, p.ad)}
                      >
                        Sil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="sayfalama">
              <button
                type="button"
                disabled={sayfa <= 1}
                onClick={() => setSayfa((s) => s - 1)}
              >
                Önceki
              </button>
              <span>Sayfa {sayfa}</span>
              <button
                type="button"
                disabled={sayfa * SAYFA_BOYUTU >= durum.veri.toplamKayit}
                onClick={() => setSayfa((s) => s + 1)}
              >
                Sonraki
              </button>
            </div>
          </>
        )
      )}
    </section>
  );
}
