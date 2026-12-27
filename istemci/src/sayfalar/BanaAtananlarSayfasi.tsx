import { Link } from 'react-router';
import { gecikmisMi, type BanaAtananKart } from '../tipler.ts';
import { banaAtananlariGetir } from '../api/kartlar.ts';
import { useOturum } from '../hooks/useOturum.ts';
import { useVeri } from '../hooks/useVeri.ts';
import { Yukleniyor } from '../bilesenler/Yukleniyor.tsx';
import { HataMesaji } from '../bilesenler/HataMesaji.tsx';

export function BanaAtananlarSayfasi() {
  const { token } = useOturum();
  const durum = useVeri<BanaAtananKart[]>(
    (signal) => banaAtananlariGetir(token!, signal),
    [token],
  );

  return (
    <section className="bolum">
      <h2>Bana Atanan Kartlar</h2>

      {durum.tur === 'yukleniyor' && <Yukleniyor />}
      {durum.tur === 'hata' && <HataMesaji mesaj={durum.mesaj} />}
      {durum.tur === 'basarili' && (
        durum.veri.length === 0 ? (
          <p className="bos-bilgi">Size atanmış bir kart bulunmuyor.</p>
        ) : (
          <ul className="duz-liste">
            {durum.veri.map((kart) => {
              const gecikmis = gecikmisMi(kart.sonTarih);
              return (
                <li
                  key={kart.id}
                  className={gecikmis ? 'liste-satir kart-gecikmis' : 'liste-satir'}
                >
                  <div>
                    <strong>{kart.baslik}</strong>
                    <div className="kart-meta">
                      <span>
                        Pano: <Link to={`/panolar/${kart.panoId}`}>{kart.panoAdi}</Link>
                      </span>
                      <span>Sütun: {kart.sutunAdi}</span>
                      <span>
                        Son tarih: {kart.sonTarih ?? 'Belirtilmemiş'}
                        {gecikmis ? ' (Gecikmiş)' : ''}
                      </span>
                    </div>
                  </div>
                  <Link to={`/panolar/${kart.panoId}`}>Panoya Git</Link>
                </li>
              );
            })}
          </ul>
        )
      )}
    </section>
  );
}
