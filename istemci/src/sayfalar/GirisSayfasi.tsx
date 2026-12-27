import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiHatasi, hataMesajiCoz } from '../api/istemci.ts';
import { useOturum } from '../hooks/useOturum.ts';

export function GirisSayfasi() {
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const { girisYap } = useOturum();
  const navigate = useNavigate();

  async function submitEt(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHata(null);
    setGonderiliyor(true);
    try {
      await girisYap(kullaniciAdi.trim(), sifre);
      navigate('/');
    } catch (e) {
      if (e instanceof ApiHatasi && e.status === 401) {
        setHata('Kullanıcı adı ya da şifre hatalı.');
      } else {
        setHata(hataMesajiCoz(e, 'Giriş yapılırken bir hata oluştu.'));
      }
    } finally {
      setGonderiliyor(false);
    }
  }

  return (
    <section className="bolum">
      <h2>Giriş Yap</h2>
      <form className="oturum-form" onSubmit={submitEt}>
        <label>
          Kullanıcı adı
          <input
            type="text"
            value={kullaniciAdi}
            onChange={(e) => setKullaniciAdi(e.target.value)}
            required
          />
        </label>
        <label>
          Şifre
          <input
            type="password"
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            required
          />
        </label>
        {hata && <p className="hata">{hata}</p>}
        <button type="submit" disabled={gonderiliyor}>
          Giriş Yap
        </button>
      </form>
      <p>
        Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>.
      </p>
    </section>
  );
}
