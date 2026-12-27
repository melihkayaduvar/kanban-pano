interface HataMesajiProps {
  mesaj: string;
}

export function HataMesaji({ mesaj }: HataMesajiProps) {
  return (
    <p className="sayfa-hata" role="alert">
      {mesaj}
    </p>
  );
}
