interface YukleniyorProps {
  mesaj?: string;
}

export function Yukleniyor({ mesaj = 'Yükleniyor…' }: YukleniyorProps) {
  return <p className="sayfa-yukleniyor">{mesaj}</p>;
}
