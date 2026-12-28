import type { Pano, PanoDetay, PanoOzet, PanoSablonu, Sutun, Uye } from '../tipler.ts';
import { apiDelete, apiGet, apiGetBaslikli, apiPatch, apiPost } from './istemci.ts';

export function panolariGetir(token: string, signal?: AbortSignal): Promise<Pano[]> {
  return apiGet<Pano[]>('/panolar', { token, signal });
}

export function panoOlustur(
  ad: string,
  token: string,
  sablon: PanoSablonu = 'varsayilan',
): Promise<Pano> {
  return apiPost<{ ad: string; sablon: PanoSablonu }, Pano>(
    '/panolar',
    { ad, sablon },
    { token },
  );
}

export function panoDetayGetir(
  panoId: number,
  token: string,
  signal?: AbortSignal,
): Promise<PanoDetay> {
  return apiGet<PanoDetay>(`/panolar/${panoId}`, { token, signal });
}

export function panoSil(panoId: number, token: string): Promise<void> {
  return apiDelete(`/panolar/${panoId}`, { token });
}

export function uyeEkle(
  panoId: number,
  kullaniciAdi: string,
  token: string,
): Promise<Uye> {
  return apiPost<{ kullaniciAdi: string }, Uye>(
    `/panolar/${panoId}/uyeler`,
    { kullaniciAdi },
    { token },
  );
}

export function uyeCikar(
  panoId: number,
  kullaniciId: number,
  token: string,
): Promise<void> {
  return apiDelete(`/panolar/${panoId}/uyeler/${kullaniciId}`, { token });
}

export function sutunEkle(panoId: number, ad: string, token: string): Promise<Sutun> {
  return apiPost<{ ad: string }, Sutun>(`/panolar/${panoId}/sutunlar`, { ad }, { token });
}

export function sutunGuncelle(
  sutunId: number,
  girdi: { ad?: string; sira?: number },
  token: string,
): Promise<Sutun> {
  return apiPatch<{ ad?: string; sira?: number }, Sutun>(
    `/sutunlar/${sutunId}`,
    girdi,
    { token },
  );
}

export interface YonetimPanoSayfasi {
  panolar: PanoOzet[];
  toplamKayit: number;
}

export async function yonetimPanolariGetir(
  sayfa: number,
  boyut: number,
  token: string,
  signal?: AbortSignal,
): Promise<YonetimPanoSayfasi> {
  const sorgu = new URLSearchParams({
    sayfa: String(sayfa),
    boyut: String(boyut),
  });
  const { veri, basliklar } = await apiGetBaslikli<PanoOzet[]>(
    `/yonetim/panolar?${sorgu.toString()}`,
    { token, signal },
  );
  const toplamKayit = Number(basliklar.get('X-Toplam-Kayit') ?? veri.length);
  return { panolar: veri, toplamKayit };
}
