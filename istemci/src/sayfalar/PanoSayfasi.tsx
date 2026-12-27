import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import type { PanoDetay } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';
import { panoDetayGetir } from '../api/panolar.ts';
import { PanoProvider } from '../context/PanoContext.tsx';
import { useOturum } from '../hooks/useOturum.ts';
import { usePano } from '../hooks/usePano.ts';
import { useVeri } from '../hooks/useVeri.ts';
import { Yukleniyor } from '../bilesenler/Yukleniyor.tsx';
import { HataMesaji } from '../bilesenler/HataMesaji.tsx';
import { SutunKutusu } from '../bilesenler/SutunKutusu.tsx';

function PanoIcerigi() {
  const { pano, islemHatasi, hatayiTemizle, sutunEkle } = usePano();
  const [atananSuzgeci, setAtananSuzgeci] = useState('');
  const [yeniSutunAdi, setYeniSutunAdi] = useState('');
  const [sutunHatasi, setSutunHatasi] = useState<string | null>(null);
  const [ekleniyor, setEkleniyor] = useState(false);

  const siraliSutunlar = [...pano.sutunlar].sort((a, b) => a.sira - b.sira);

  const suzulenKartlar = pano.kartlar.filter((kart) => {
    if (atananSuzgeci === '') return true;
    if (atananSuzgeci === 'atanmamis') return kart.atananId === null;
    return kart.atananId === Number(atananSuzgeci);
  });

  async function yeniSutunSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temiz = yeniSutunAdi.trim();
    if (!temiz) return;
    setSutunHatasi(null);
    setEkleniyor(true);
    try {
      await sutunEkle(temiz);
      setYeniSutunAdi('');
    } catch (e) {
      setSutunHatasi(hataMesajiCoz(e, 'Sütun eklenemedi.'));
    } finally {
      setEkleniyor(false);
    }
  }

  return (
    <section className="bolum">
      <div className="pano-ust-bar">
        <div>
          <h2>{pano.ad}</h2>
          <Link to={`/panolar/${pano.id}/ayarlar`}>Üyeler ve Ayarlar</Link>
        </div>

        <label className="suzgec-label">
          Atanan kişiye göre süz
          <select
            value={atananSuzgeci}
            onChange={(e) => setAtananSuzgeci(e.target.value)}
          >
            <option value="">Tümü</option>
            <option value="atanmamis">Atanmamış</option>
            {pano.uyeler.map((u) => (
              <option key={u.kullaniciId} value={String(u.kullaniciId)}>
                {u.kullaniciAdi}
              </option>
            ))}
          </select>
        </label>
      </div>

      {islemHatasi && (
        <div className="sayfa-hata hata-satir">
          <span>{islemHatasi}</span>
          <button type="button" className="ikincil-dugme" onClick={hatayiTemizle}>
            Kapat
          </button>
        </div>
      )}

      <div className="pano">
        {siraliSutunlar.map((sutun, indeks) => {
          const sutunKartlari = suzulenKartlar
            .filter((k) => k.sutunId === sutun.id)
            .sort((a, b) => a.sira - b.sira);
          const toplamSutunKarti = pano.kartlar.filter(
            (k) => k.sutunId === sutun.id,
          ).length;

          return (
            <SutunKutusu
              key={sutun.id}
              sutun={sutun}
              sutunIndeks={indeks}
              sutunlar={siraliSutunlar}
              kartlar={sutunKartlari}
              toplamSutunKarti={toplamSutunKarti}
            />
          );
        })}
      </div>

      <form className="satir-form sutun-ekle-form" onSubmit={yeniSutunSubmit}>
        <label>
          Yeni sütun adı
          <input
            type="text"
            value={yeniSutunAdi}
            onChange={(e) => setYeniSutunAdi(e.target.value)}
            placeholder="ör. İnceleme"
            maxLength={50}
            required
          />
        </label>
        <button type="submit" disabled={ekleniyor}>
          Sütun Ekle
        </button>
      </form>
      {sutunHatasi && <HataMesaji mesaj={sutunHatasi} />}
    </section>
  );
}

export function PanoSayfasi() {
  const { id } = useParams();
  const { token } = useOturum();
  const panoId = Number(id);

  const durum = useVeri<PanoDetay>(
    (signal) => panoDetayGetir(panoId, token!, signal),
    [panoId, token],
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

  return (
    <PanoProvider key={durum.veri.id} baslangicPano={durum.veri}>
      <PanoIcerigi />
    </PanoProvider>
  );
}
