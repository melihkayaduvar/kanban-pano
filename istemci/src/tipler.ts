export type Rol = 'kullanici' | 'yonetici';
export type PanoSablonu = 'varsayilan' | 'yazilim' | 'ders';

export interface Kullanici {
  id: number;
  kullaniciAdi: string;
  rol: Rol;
  olusturmaZamani?: string;
}

export interface Pano {
  id: number;
  ad: string;
  sahipId: number;
  olusturmaZamani: string;
}

export interface Uye {
  kullaniciId: number;
  kullaniciAdi: string;
}

export interface Sutun {
  id: number;
  panoId: number;
  ad: string;
  sira: number;
}

export interface Kart {
  id: number;
  sutunId: number;
  baslik: string;
  aciklama: string;
  sira: number;
  atananId: number | null;
  sonTarih: string | null;
  olusturanId: number;
}

export interface BanaAtananKart extends Kart {
  panoId: number;
  panoAdi: string;
  sutunAdi: string;
}

export interface PanoDetay extends Pano {
  uyeler: Uye[];
  sutunlar: Sutun[];
  kartlar: Kart[];
}

export interface PanoOzet {
  id: number;
  ad: string;
  sahipAdi: string;
  uyeSayisi: number;
  sutunSayisi: number;
  kartSayisi: number;
}

export interface KartOlusturGirdisi {
  baslik: string;
  aciklama?: string;
  sonTarih?: string | null;
  atananId?: number | null;
}

export interface KartGuncelleGirdisi {
  baslik?: string;
  aciklama?: string;
  sonTarih?: string | null;
  atananId?: number | null;
}

export interface KartTasiGirdisi {
  hedefSutunId: number;
  yeniSira: number;
}

export interface Yorum {
  id: number;
  kartId: number;
  yazarId: number;
  yazarAdi: string;
  icerik: string;
  olusturmaZamani: string;
}

export function bugununTarihi(): string {
  const simdi = new Date();
  const yil = simdi.getFullYear();
  const ay = String(simdi.getMonth() + 1).padStart(2, '0');
  const gun = String(simdi.getDate()).padStart(2, '0');
  return `${yil}-${ay}-${gun}`;
}

export function gecikmisMi(sonTarih: string | null): boolean {
  return sonTarih !== null && sonTarih < bugununTarihi();
}
