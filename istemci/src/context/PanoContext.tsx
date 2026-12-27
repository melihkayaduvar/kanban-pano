import { createContext, useReducer, useState, type ReactNode } from 'react';
import type {
  Kart,
  KartGuncelleGirdisi,
  KartOlusturGirdisi,
  PanoDetay,
  Sutun,
} from '../tipler.ts';
import { hataMesajiCoz } from '../api/istemci.ts';
import {
  kartEkle as kartEkleApi,
  kartGuncelle as kartGuncelleApi,
  kartSil as kartSilApi,
  kartTasi as kartTasiApi,
} from '../api/kartlar.ts';
import {
  sutunEkle as sutunEkleApi,
  sutunGuncelle as sutunGuncelleApi,
} from '../api/panolar.ts';
import { useOturum } from '../hooks/useOturum.ts';

export type PanoEylemi =
  | { tur: 'YUKLE'; pano: PanoDetay }
  | { tur: 'SUTUN_EKLE'; sutun: Sutun }
  | { tur: 'SUTUN_GUNCELLE'; sutun: Sutun }
  | { tur: 'KART_EKLE'; kart: Kart }
  | { tur: 'KART_GUNCELLE'; kart: Kart }
  | { tur: 'KART_SIL'; kartId: number }
  | { tur: 'KART_TASI'; kartId: number; hedefSutunId: number; yeniSira: number };

function kartiTasiyipNumarala(
  durum: PanoDetay,
  kartId: number,
  hedefSutunId: number,
  yeniSira: number,
): PanoDetay {
  const tasinan = durum.kartlar.find((k) => k.id === kartId);
  if (!tasinan) {
    return durum;
  }

  const kaynakSutunId = tasinan.sutunId;
  const kaynakKartlar = durum.kartlar
    .filter((k) => k.sutunId === kaynakSutunId && k.id !== kartId)
    .sort((a, b) => a.sira - b.sira);

  if (kaynakSutunId === hedefSutunId) {
    const konum = Math.max(0, Math.min(yeniSira, kaynakKartlar.length));
    const sirali = [
      ...kaynakKartlar.slice(0, konum),
      { ...tasinan, sutunId: hedefSutunId },
      ...kaynakKartlar.slice(konum),
    ].map((k, i) => ({ ...k, sira: i }));
    const digerleri = durum.kartlar.filter((k) => k.sutunId !== kaynakSutunId);
    return { ...durum, kartlar: [...digerleri, ...sirali] };
  }

  const yeniKaynak = kaynakKartlar.map((k, i) => ({ ...k, sira: i }));
  const hedefKartlar = durum.kartlar
    .filter((k) => k.sutunId === hedefSutunId)
    .sort((a, b) => a.sira - b.sira);
  const konum = Math.max(0, Math.min(yeniSira, hedefKartlar.length));
  const yeniHedef = [
    ...hedefKartlar.slice(0, konum),
    { ...tasinan, sutunId: hedefSutunId },
    ...hedefKartlar.slice(konum),
  ].map((k, i) => ({ ...k, sira: i }));

  const digerleri = durum.kartlar.filter(
    (k) => k.sutunId !== kaynakSutunId && k.sutunId !== hedefSutunId,
  );
  return { ...durum, kartlar: [...digerleri, ...yeniKaynak, ...yeniHedef] };
}

function sutunuGuncelleVeNumarala(durum: PanoDetay, guncel: Sutun): PanoDetay {
  const digerleri = durum.sutunlar
    .filter((s) => s.id !== guncel.id)
    .sort((a, b) => a.sira - b.sira);
  const konum = Math.max(0, Math.min(guncel.sira, digerleri.length));
  const sirali = [
    ...digerleri.slice(0, konum),
    guncel,
    ...digerleri.slice(konum),
  ].map((s, i) => ({ ...s, sira: i }));
  return { ...durum, sutunlar: sirali };
}

export function panoReducer(durum: PanoDetay, eylem: PanoEylemi): PanoDetay {
  switch (eylem.tur) {
    case 'YUKLE':
      return eylem.pano;
    case 'SUTUN_EKLE':
      return { ...durum, sutunlar: [...durum.sutunlar, eylem.sutun] };
    case 'SUTUN_GUNCELLE':
      return sutunuGuncelleVeNumarala(durum, eylem.sutun);
    case 'KART_EKLE':
      return { ...durum, kartlar: [...durum.kartlar, eylem.kart] };
    case 'KART_GUNCELLE':
      return {
        ...durum,
        kartlar: durum.kartlar.map((k) => (k.id === eylem.kart.id ? eylem.kart : k)),
      };
    case 'KART_SIL': {
      const silinen = durum.kartlar.find((k) => k.id === eylem.kartId);
      if (!silinen) {
        return durum;
      }
      const kalanSutun = durum.kartlar
        .filter((k) => k.sutunId === silinen.sutunId && k.id !== eylem.kartId)
        .sort((a, b) => a.sira - b.sira)
        .map((k, i) => ({ ...k, sira: i }));
      const digerleri = durum.kartlar.filter((k) => k.sutunId !== silinen.sutunId);
      return { ...durum, kartlar: [...digerleri, ...kalanSutun] };
    }
    case 'KART_TASI':
      return kartiTasiyipNumarala(
        durum,
        eylem.kartId,
        eylem.hedefSutunId,
        eylem.yeniSira,
      );
  }
}

export interface PanoBaglami {
  pano: PanoDetay;
  islemHatasi: string | null;
  hatayiTemizle: () => void;
  sutunEkle: (ad: string) => Promise<void>;
  sutunGuncelle: (sutunId: number, girdi: { ad?: string; sira?: number }) => Promise<void>;
  kartEkle: (sutunId: number, girdi: KartOlusturGirdisi) => Promise<void>;
  kartGuncelle: (kartId: number, girdi: KartGuncelleGirdisi) => Promise<void>;
  kartSil: (kartId: number) => Promise<void>;
  kartiTasi: (kartId: number, hedefSutunId: number, yeniSira: number) => Promise<void>;
}

export const PanoContext = createContext<PanoBaglami | null>(null);

interface PanoProviderProps {
  baslangicPano: PanoDetay;
  children: ReactNode;
}

export function PanoProvider({ baslangicPano, children }: PanoProviderProps) {
  const { token } = useOturum();
  const [pano, dispatch] = useReducer(panoReducer, baslangicPano);
  const [islemHatasi, setIslemHatasi] = useState<string | null>(null);

  function hatayiTemizle() {
    setIslemHatasi(null);
  }

  async function sutunEkle(ad: string) {
    if (!token) return;
    setIslemHatasi(null);
    const yeni = await sutunEkleApi(pano.id, ad, token);
    dispatch({ tur: 'SUTUN_EKLE', sutun: yeni });
  }

  async function sutunGuncelle(
    sutunId: number,
    girdi: { ad?: string; sira?: number },
  ) {
    if (!token) return;
    setIslemHatasi(null);
    try {
      const guncel = await sutunGuncelleApi(sutunId, girdi, token);
      dispatch({ tur: 'SUTUN_GUNCELLE', sutun: guncel });
    } catch (hata) {
      setIslemHatasi(hataMesajiCoz(hata, 'Sütun güncellenemedi.'));
    }
  }

  async function kartEkle(sutunId: number, girdi: KartOlusturGirdisi) {
    if (!token) return;
    setIslemHatasi(null);
    const yeni = await kartEkleApi(sutunId, girdi, token);
    dispatch({ tur: 'KART_EKLE', kart: yeni });
  }

  async function kartGuncelle(kartId: number, girdi: KartGuncelleGirdisi) {
    if (!token) return;
    setIslemHatasi(null);
    const guncel = await kartGuncelleApi(kartId, girdi, token);
    dispatch({ tur: 'KART_GUNCELLE', kart: guncel });
  }

  async function kartSil(kartId: number) {
    if (!token) return;
    setIslemHatasi(null);
    const onceki = pano;
    dispatch({ tur: 'KART_SIL', kartId });
    try {
      await kartSilApi(kartId, token);
    } catch (hata) {
      dispatch({ tur: 'YUKLE', pano: onceki });
      setIslemHatasi(hataMesajiCoz(hata, 'Kart silinemedi; pano eski hâline döndürüldü.'));
    }
  }

  async function kartiTasi(kartId: number, hedefSutunId: number, yeniSira: number) {
    if (!token) return;
    setIslemHatasi(null);
    const onceki = pano;
    dispatch({ tur: 'KART_TASI', kartId, hedefSutunId, yeniSira });
    try {
      await kartTasiApi(kartId, { hedefSutunId, yeniSira }, token);
    } catch {
      dispatch({ tur: 'YUKLE', pano: onceki });
      setIslemHatasi('Kart taşınamadı; pano eski hâline döndürüldü.');
    }
  }

  const deger: PanoBaglami = {
    pano,
    islemHatasi,
    hatayiTemizle,
    sutunEkle,
    sutunGuncelle,
    kartEkle,
    kartGuncelle,
    kartSil,
    kartiTasi,
  };

  return <PanoContext.Provider value={deger}>{children}</PanoContext.Provider>;
}
