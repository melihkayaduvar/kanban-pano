import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiHatasi, hataMesajiCoz } from '../api/istemci.ts';
import { useOturum } from '../hooks/useOturum.ts';

export function KayitSayfasi() {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const { kayitOl } = useOturum();
  const navigate = useNavigate();

  async function submitEt(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const temizAd = kullaniciAdi.trim();
    if (temizAd.length < 3) {
      setHata('Kullanıcı adı en az 3 karakter olmalıdır.');
      return;
    }
    if (sifre.length < 8) {
      setHata('Şifre en az 8 karakter olmalıdır.');
      return;
    }
    setHata(null);
    setGonderiliyor(true);
    try {
      await kayitOl(temizAd, sifre);
      navigate('/');
    } catch (e) {
      if (e instanceof ApiHatasi && e.status === 409) {
        setHata('Bu kullanıcı adı zaten alınmış.');
      } else {
        setHata(hataMesajiCoz(e, 'Kayıt olurken bir hata oluştu.'));
      }
    } finally {
      setGonderiliyor(false);
    }
  }

  return (
    <section className="bolum">
      <h2>Kayıt Ol</h2>
      <form className="oturum-form" onSubmit={submitEt}>
        <label>
          Kullanıcı adı (en az 3 karakter)
          <input
            type="text"
            value={kullaniciAdi}
            onChange={(e) => setKullaniciAdi(e.target.value)}
            minLength={3}
            maxLength={50}
            required
          />
        </label>
        <label>
          Şifre (en az 8 karakter)
          <input
            type="password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        {hata && <p className="hata">{hata}</p>}
        <button type="submit" disabled={gonderiliyor}>
          Kayıt Ol
        </button>
      </form>
      <p>
        Zaten hesabınız var mı? <Link to="/giris">Giriş yapın</Link>.
      </p>
    </section>
  );
}
