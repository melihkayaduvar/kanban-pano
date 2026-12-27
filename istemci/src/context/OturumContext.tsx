import { createContext, useEffect, useState, type ReactNode } from 'react';
import type { Kullanici, Rol } from '../tipler.ts';
import { girisYap as girisYapApi, kayitOl as kayitOlApi } from '../api/auth.ts';

export interface OturumBaglami {
  kullanici: Kullanici | null;
  token: string | null;
  yukleniyor: boolean;
  girisYap: (kullaniciAdi: string, sifre: string) => Promise<void>;
  kayitOl: (kullaniciAdi: string, sifre: string) => Promise<void>;
  cikisYap: () => void;
}

export const OturumContext = createContext<OturumBaglami | null>(null);

const TOKEN_ANAHTARI = 'kanban-oturum-token';
const KULLANICI_ANAHTARI = 'kanban-oturum-kullanici';

function jwtPayloadCoz(token: string): { sub: string; rol: Rol } {
  const [, payloadBolumu] = token.split('.');
  const json = atob(payloadBolumu.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(json) as { sub: string; rol: Rol };
}

interface OturumProviderProps {
  children: ReactNode;
}

export function OturumProvider({ children }: OturumProviderProps) {
  const [kullanici, setKullanici] = useState<Kullanici | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    const kayitliToken = localStorage.getItem(TOKEN_ANAHTARI);
    const kayitliKullanici = localStorage.getItem(KULLANICI_ANAHTARI);
    if (kayitliToken && kayitliKullanici) {
      try {
        setToken(kayitliToken);
        setKullanici(JSON.parse(kayitliKullanici) as Kullanici);
      } catch {
        localStorage.removeItem(TOKEN_ANAHTARI);
        localStorage.removeItem(KULLANICI_ANAHTARI);
      }
    }
    setYukleniyor(false);
  }, []);

  function oturumuKaydet(yeniToken: string, yeniKullanici: Kullanici) {
    setToken(yeniToken);
    setKullanici(yeniKullanici);
    localStorage.setItem(TOKEN_ANAHTARI, yeniToken);
    localStorage.setItem(KULLANICI_ANAHTARI, JSON.stringify(yeniKullanici));
  }

  async function girisYap(kullaniciAdi: string, sifre: string) {
    const cevap = await girisYapApi(kullaniciAdi, sifre);
    const { sub, rol } = jwtPayloadCoz(cevap.accessToken);
    oturumuKaydet(cevap.accessToken, {
      id: Number(sub),
      kullaniciAdi,
      rol,
    });
  }

  async function kayitOl(kullaniciAdi: string, sifre: string) {
    const yeniKullanici = await kayitOlApi({ kullaniciAdi, sifre });
    const cevap = await girisYapApi(kullaniciAdi, sifre);
    oturumuKaydet(cevap.accessToken, yeniKullanici);
  }

  function cikisYap() {
    setToken(null);
    setKullanici(null);
    localStorage.removeItem(TOKEN_ANAHTARI);
    localStorage.removeItem(KULLANICI_ANAHTARI);
  }

  const deger: OturumBaglami = {
    kullanici,
    token,
    yukleniyor,
    girisYap,
    kayitOl,
    cikisYap,
  };

  return <OturumContext.Provider value={deger}>{children}</OturumContext.Provider>;
}
