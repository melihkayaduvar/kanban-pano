import { useState, type DragEvent, type FormEvent } from 'react';
import type { Kart, Sutun } from '../tipler.ts';
import { usePano } from '../hooks/usePano.ts';
import { KartFormu } from './KartFormu.tsx';
import { KartOgesi } from './KartOgesi.tsx';

interface SutunKutusuProps {
  sutun: Sutun;
  sutunIndeks: number;
  sutunlar: Sutun[];
  kartlar: Kart[];
  toplamSutunKarti: number;
}

export function SutunKutusu({
  sutun,
  sutunIndeks,
  sutunlar,
  kartlar,
  toplamSutunKarti,
}: SutunKutusuProps) {
  const { pano, sutunGuncelle, kartEkle, kartiTasi } = usePano();
  const [yeniKartAcik, setYeniKartAcik] = useState(false);
  const [adDuzenleniyor, setAdDuzenleniyor] = useState(false);
  const [yeniAd, setYeniAd] = useState(sutun.ad);

  async function adKaydet(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temiz = yeniAd.trim();
    if (!temiz) return;
    await sutunGuncelle(sutun.id, { ad: temiz });
    setAdDuzenleniyor(false);
  }

  function uzerindeSurukle(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function birak(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    const kartId = Number(e.dataTransfer.getData('text/plain'));
    if (!Number.isNaN(kartId) && kartId > 0) {
      kartiTasi(kartId, sutun.id, toplamSutunKarti);
    }
  }

  return (
    <section
      className="sutun"
      onDragOver={uzerindeSurukle}
      onDrop={birak}
    >
      <header className="sutun-baslik">
        {adDuzenleniyor ? (
          <form className="sutun-ad-form" onSubmit={adKaydet}>
            <input
              type="text"
              value={yeniAd}
              onChange={(e) => setYeniAd(e.target.value)}
              maxLength={50}
              required
            />
            <button type="submit">Kaydet</button>
            <button
              type="button"
              className="ikincil-dugme"
              onClick={() => {
                setYeniAd(sutun.ad);
                setAdDuzenleniyor(false);
              }}
            >
              İptal
            </button>
          </form>
        ) : (
          <>
            <h3>
              {sutun.ad} ({kartlar.length})
            </h3>
            <div className="sutun-dugmeler">
              <button
                type="button"
                title="Sütunu sola taşı"
                disabled={sutunIndeks === 0}
                onClick={() => sutunGuncelle(sutun.id, { sira: sutunIndeks - 1 })}
              >
                ←
              </button>
              <button
                type="button"
                title="Sütunu sağa taşı"
                disabled={sutunIndeks >= sutunlar.length - 1}
                onClick={() => sutunGuncelle(sutun.id, { sira: sutunIndeks + 1 })}
              >
                →
              </button>
              <button
                type="button"
                onClick={() => {
                  setYeniAd(sutun.ad);
                  setAdDuzenleniyor(true);
                }}
              >
                Adlandır
              </button>
            </div>
          </>
        )}
      </header>

      <div className="sutun-kartlar">
        {kartlar.length === 0 ? (
          <p className="bos-bilgi">Bu sütunda kart yok.</p>
        ) : (
          kartlar.map((kart) => (
            <KartOgesi
              key={kart.id}
              kart={kart}
              sutunIndeks={sutunIndeks}
              sutunlar={sutunlar}
              sutundakiToplam={toplamSutunKarti}
            />
          ))
        )}
      </div>

      {yeniKartAcik ? (
        <KartFormu
          uyeler={pano.uyeler}
          onKaydet={async (girdi) => {
            await kartEkle(sutun.id, girdi);
            setYeniKartAcik(false);
          }}
          onIptal={() => setYeniKartAcik(false)}
        />
      ) : (
        <button
          type="button"
          className="kart-ekle-dugme"
          onClick={() => setYeniKartAcik(true)}
        >
          + Kart Ekle
        </button>
      )}
    </section>
  );
}
