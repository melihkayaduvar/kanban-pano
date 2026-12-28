import { useEffect, useState, type FormEvent } from 'react';
import type { Yorum } from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';
import { yorumEkle, yorumlariGetir, yorumSil } from '../api/kartlar.ts';
import { useOturum } from '../hooks/useOturum.ts';

interface KartYorumlariProps {
  kartId: number;
  panoSahipId: number;
}

export function KartYorumlari({ kartId, panoSahipId }: KartYorumlariProps) {
  const { token, kullanici } = useOturum();
  const [yorumlar, setYorumlar] = useState<Yorum[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);
  const [icerik, setIcerik] = useState('');
  const [gonderiliyor, setGonderiliyor] = useState(false);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setYukleniyor(true);
    setHata(null);

    yorumlariGetir(kartId, token, controller.signal)
      .then((liste) => {
        setYorumlar(liste);
        setYukleniyor(false);
      })
      .catch((e) => {
        if (e instanceof DOMException && e.name === 'AbortError') return;
        setHata(hataMesajiCoz(e, 'Yorumlar yüklenemedi.'));
        setYukleniyor(false);
      });

    return () => controller.abort();
  }, [kartId, token]);

  async function ekleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temiz = icerik.trim();
    if (!temiz || !token) return;
    setHata(null);
    setGonderiliyor(true);
    try {
      const yeni = await yorumEkle(kartId, temiz, token);
      setYorumlar((onceki) => [...onceki, yeni]);
      setIcerik('');
    } catch (e) {
      setHata(hataMesajiCoz(e, 'Yorum eklenemedi.'));
    } finally {
      setGonderiliyor(false);
    }
  }

  async function silTikla(yorumId: number) {
    if (!token) return;
    if (!window.confirm('Bu yorum silinsin mi?')) {
      return;
    }
    setHata(null);
    try {
      await yorumSil(kartId, yorumId, token);
      setYorumlar((onceki) => onceki.filter((y) => y.id !== yorumId));
    } catch (e) {
      setHata(hataMesajiCoz(e, 'Yorum silinemedi.'));
    }
  }

  return (
    <div className="yorum-alani">
      {yukleniyor && <p className="bos-bilgi">Yorumlar yükleniyor…</p>}
      {hata && <p className="hata">{hata}</p>}

      {!yukleniyor && yorumlar.length === 0 && (
        <p className="bos-bilgi">Henüz yorum yok.</p>
      )}

      {yorumlar.length > 0 && (
        <ul className="yorum-liste">
          {yorumlar.map((y) => {
            const silebilir =
              kullanici !== null &&
              (kullanici.id === y.yazarId || kullanici.id === panoSahipId);
            return (
              <li key={y.id} className="yorum-ogesi">
                <div className="yorum-ust">
                  <strong>{y.yazarAdi}</strong>
                  <span>{y.olusturmaZamani.slice(0, 16).replace('T', ' ')}</span>
                  {silebilir && (
                    <button
                      type="button"
                      className="sil-dugme yorum-sil"
                      onClick={() => silTikla(y.id)}
                    >
                      Sil
                    </button>
                  )}
                </div>
                <p className="yorum-metin">{y.icerik}</p>
              </li>
            );
          })}
        </ul>
      )}

      <form className="yorum-form" onSubmit={ekleSubmit}>
        <input
          type="text"
          value={icerik}
          onChange={(e) => setIcerik(e.target.value)}
          placeholder="Yorum yaz…"
          maxLength={1000}
          required
        />
        <button type="submit" disabled={gonderiliyor}>
          Gönder
        </button>
      </form>
    </div>
  );
}
