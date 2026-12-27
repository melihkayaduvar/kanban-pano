import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { PanoDetay } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';
import { panoDetayGetir, panoSil, uyeCikar, uyeEkle } from '../api/panolar.ts';
import { useOturum } from '../hooks/useOturum.ts';
import { useVeri } from '../hooks/useVeri.ts';
import { Yukleniyor } from '../bilesenler/Yukleniyor.tsx';
import { HataMesaji } from '../bilesenler/HataMesaji.tsx';
import { UyeListesi } from '../bilesenler/UyeListesi.tsx';

export function PanoAyarlariSayfasi() {
  const { id } = useParams();
  const panoId = Number(id);
  const { token, kullanici } = useOturum();
  const navigate = useNavigate();
  const [yenileSayaci, setYenileSayaci] = useState(0);
  const [silmeHatasi, setSilmeHatasi] = useState<string | null>(null);

  const durum = useVeri<PanoDetay>(
    (signal) => panoDetayGetir(panoId, token!, signal),
    [panoId, token, yenileSayaci],
  );

  if (Number.isNaN(panoId) || panoId <= 0) {
    return <HataMesaji mesaj="Geçersiz pano kimliği." />;
  }
  if (durum.tur === 'yukleniyor') {
    return <Yukleniyor />;
  }
  if (durum.tur === 'hata') {
    return (
      <section className="bolum">
        <HataMesaji mesaj={durum.mesaj} />
        <Link to="/">Panolarıma dön</Link>
      </section>
    );
  }

  const pano = durum.veri;
  const sahipMi = kullanici?.id === pano.sahipId;

  async function panoyuSilTikla() {
    if (!token) return;
    if (!window.confirm(`"${pano.ad}" panosu ve tüm kartları silinsin mi?`)) {
      return;
    }
    setSilmeHatasi(null);
    try {
      await panoSil(pano.id, token);
      navigate('/');
    } catch (e) {
      setSilmeHatasi(hataMesajiCoz(e, 'Pano silinemedi.'));
    }
  }

  return (
    <section className="bolum">
      <div className="pano-ust-bar">
        <h2>{pano.ad} — Ayarlar</h2>
        <Link to={`/panolar/${pano.id}`}>Panoya dön</Link>
      </div>

      <h3>Üyeler</h3>
      <UyeListesi
        uyeler={pano.uyeler}
        sahipId={pano.sahipId}
        sahipMi={sahipMi}
        onEkle={async (kullaniciAdi) => {
          await uyeEkle(pano.id, kullaniciAdi, token!);
          setYenileSayaci((s) => s + 1);
        }}
        onCikar={async (kullaniciId) => {
          await uyeCikar(pano.id, kullaniciId, token!);
          setYenileSayaci((s) => s + 1);
        }}
      />

      {sahipMi && (
        <div className="tehlikeli-bolge">
          <h3>Panoyu Sil</h3>
          <p>Bu işlem panoyu, sütunlarını ve tüm kartlarını kalıcı olarak siler.</p>
          {silmeHatasi && <HataMesaji mesaj={silmeHatasi} />}
          <button type="button" className="sil-dugme" onClick={panoyuSilTikla}>
            Panoyu Sil
          </button>
        </div>
      )}
    </section>
  );
}
