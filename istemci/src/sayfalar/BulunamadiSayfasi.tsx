import { Link } from 'react-router';

export function BulunamadiSayfasi() {
  return (
    <section className="bulunamadi">
      <h2>Sayfa Bulunamadı</h2>
      <p>Aradığınız sayfa mevcut değil.</p>
      <Link to="/">Ana sayfaya dön</Link>
    </section>
  );
}
