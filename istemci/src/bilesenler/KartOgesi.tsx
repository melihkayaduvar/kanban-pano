import { useState } from 'react';
import { gecikmisMi, type Kart, type Sutun } from '../tipler.ts';
import { usePano } from '../hooks/usePano.ts';
import { KartFormu } from './KartFormu.tsx';
import { KartYorumlari } from './KartYorumlari.tsx';

interface KartOgesiProps {
  kart: Kart;
  sutunIndeks: number;
  sutunlar: Sutun[];
  sutundakiToplam: number;
}

export function KartOgesi({
  kart,
  sutunIndeks,
  sutunlar,
  sutundakiToplam,
}: KartOgesiProps) {
  const { pano, kartGuncelle, kartSil, kartiTasi } = usePano();
  const [duzenleniyor, setDuzenleniyor] = useState(false);
  const [yorumlarAcik, setYorumlarAcik] = useState(false);

  const atanan = pano.uyeler.find((u) => u.kullaniciId === kart.atananId);
  const gecikmis = gecikmisMi(kart.sonTarih);

  const oncekiSutun = sutunIndeks > 0 ? sutunlar[sutunIndeks - 1] : null;
  const sonrakiSutun =
    sutunIndeks < sutunlar.length - 1 ? sutunlar[sutunIndeks + 1] : null;

  if (duzenleniyor) {
    return (
      <div className="kart">
        <KartFormu
          uyeler={pano.uyeler}
          baslangic={kart}
          onKaydet={async (girdi) => {
            await kartGuncelle(kart.id, girdi);
            setDuzenleniyor(false);
          }}
          onIptal={() => setDuzenleniyor(false)}
        />
      </div>
    );
  }

  return (
    <article
      className={gecikmis ? 'kart kart-gecikmis' : 'kart'}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', String(kart.id));
        e.dataTransfer.effectAllowed = 'move';
      }}
    >
      <div className="kart-baslik">{kart.baslik}</div>
      {kart.aciklama && <p className="kart-aciklama">{kart.aciklama}</p>}
      <div className="kart-meta">
        <span>Atanan: {atanan ? atanan.kullaniciAdi : 'Yok'}</span>
        {kart.sonTarih && (
          <span className={gecikmis ? 'son-tarih-gecikmis' : ''}>
            Son tarih: {kart.sonTarih}
            {gecikmis ? ' (Gecikmiş)' : ''}
          </span>
        )}
      </div>
      <div className="kart-islemler">
        <button
          type="button"
          title="Önceki sütuna taşı"
          disabled={!oncekiSutun}
          onClick={() => {
            if (oncekiSutun) {
              const hedefSayi = pano.kartlar.filter(
                (k) => k.sutunId === oncekiSutun.id,
              ).length;
              kartiTasi(kart.id, oncekiSutun.id, hedefSayi);
            }
          }}
        >
          ←
        </button>
        <button
          type="button"
          title="Yukarı taşı"
          disabled={kart.sira === 0}
          onClick={() => kartiTasi(kart.id, kart.sutunId, kart.sira - 1)}
        >
          ↑
        </button>
        <button
          type="button"
          title="Aşağı taşı"
          disabled={kart.sira >= sutundakiToplam - 1}
          onClick={() => kartiTasi(kart.id, kart.sutunId, kart.sira + 1)}
        >
          ↓
        </button>
        <button
          type="button"
          title="Sonraki sütuna taşı"
          disabled={!sonrakiSutun}
          onClick={() => {
            if (sonrakiSutun) {
              const hedefSayi = pano.kartlar.filter(
                (k) => k.sutunId === sonrakiSutun.id,
              ).length;
              kartiTasi(kart.id, sonrakiSutun.id, hedefSayi);
            }
          }}
        >
          →
        </button>
        <button type="button" onClick={() => setDuzenleniyor(true)}>
          Düzenle
        </button>
        <button
          type="button"
          className="ikincil-dugme"
          onClick={() => setYorumlarAcik((acik) => !acik)}
        >
          {yorumlarAcik ? 'Yorumları Gizle' : 'Yorumlar'}
        </button>
        <button
          type="button"
          className="sil-dugme"
          onClick={() => {
            if (window.confirm(`"${kart.baslik}" kartı silinsin mi?`)) {
              kartSil(kart.id);
            }
          }}
        >
          Sil
        </button>
      </div>
      {yorumlarAcik && (
        <KartYorumlari kartId={kart.id} panoSahipId={pano.sahipId} />
      )}
    </article>
  );
}
