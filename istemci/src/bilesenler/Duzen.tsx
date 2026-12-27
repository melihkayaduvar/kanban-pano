import { Link, Outlet, useNavigate } from 'react-router';
import { useOturum } from '../hooks/useOturum.ts';

export function Duzen() {
  const { kullanici, cikisYap } = useOturum();
  const navigate = useNavigate();

  function cikisYapVeYonlendir() {
    cikisYap();
    navigate('/giris');
  }

  return (
    <div className="duzen">
      <nav className="duzen-nav">
        <span className="duzen-baslik">Ekip Görev Panosu</span>
        {kullanici && (
          <>
            <Link to="/">Panolarım</Link>
            <Link to="/atananlar">Bana Atananlar</Link>
            {kullanici.rol === 'yonetici' && <Link to="/yonetim">Yönetim</Link>}
          </>
        )}
        <span className="nav-oturum">
          {kullanici ? (
            <>
              <span>{kullanici.kullaniciAdi}</span>
              <button type="button" onClick={cikisYapVeYonlendir}>
                Çıkış Yap
              </button>
            </>
          ) : (
            <>
              <Link to="/giris">Giriş Yap</Link>
              <Link to="/kayit">Kayıt Ol</Link>
            </>
          )}
        </span>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
