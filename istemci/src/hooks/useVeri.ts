import { useEffect, useState } from 'react';
import { hataMesajiCoz } from '../api/istemci.ts';

export type VeriDurumu<T> =
  | { tur: 'yukleniyor' }
  | { tur: 'hata'; mesaj: string }
  | { tur: 'basarili'; veri: T };

export function useVeri<T>(
  cagri: (signal: AbortSignal) => Promise<T>,
  bagimliliklar: unknown[],
): VeriDurumu<T> {
  const [durum, setDurum] = useState<VeriDurumu<T>>({ tur: 'yukleniyor' });

  useEffect(() => {
    const controller = new AbortController();
    setDurum({ tur: 'yukleniyor' });

    async function veriyiGetir() {
      try {
        const veri = await cagri(controller.signal);
        setDurum({ tur: 'basarili', veri });
      } catch (hata) {
        if (hata instanceof DOMException && hata.name === 'AbortError') {
          return;
        }
        setDurum({ tur: 'hata', mesaj: hataMesajiCoz(hata, 'Veri alınamadı.') });
      }
    }

    veriyiGetir();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, bagimliliklar);

  return durum;
}
