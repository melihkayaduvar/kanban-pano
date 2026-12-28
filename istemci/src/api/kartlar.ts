import type {
  BanaAtananKart,
  Kart,
  KartGuncelleGirdisi,
  KartOlusturGirdisi,
  KartTasiGirdisi,
  Yorum,
} from '../tipler.ts';
import { apiDelete, apiGet, apiPatch, apiPost } from './istemci.ts';

export function kartEkle(
  sutunId: number,
  girdi: KartOlusturGirdisi,
  token: string,
): Promise<Kart> {
  return apiPost<KartOlusturGirdisi, Kart>(`/sutunlar/${sutunId}/kartlar`, girdi, { token });
}

export function kartGuncelle(
  kartId: number,
  girdi: KartGuncelleGirdisi,
  token: string,
): Promise<Kart> {
  return apiPatch<KartGuncelleGirdisi, Kart>(`/kartlar/${kartId}`, girdi, { token });
}

export function kartSil(kartId: number, token: string): Promise<void> {
  return apiDelete(`/kartlar/${kartId}`, { token });
}

export function kartTasi(
  kartId: number,
  girdi: KartTasiGirdisi,
  token: string,
): Promise<Kart> {
  return apiPatch<KartTasiGirdisi, Kart>(`/kartlar/${kartId}/tasi`, girdi, { token });
}

export function banaAtananlariGetir(
  token: string,
  signal?: AbortSignal,
): Promise<BanaAtananKart[]> {
  return apiGet<BanaAtananKart[]>('/kartlar/bana-atananlar', { token, signal });
}

export function yorumlariGetir(
  kartId: number,
  token: string,
  signal?: AbortSignal,
): Promise<Yorum[]> {
  return apiGet<Yorum[]>(`/kartlar/${kartId}/yorumlar`, { token, signal });
}

export function yorumEkle(
  kartId: number,
  icerik: string,
  token: string,
): Promise<Yorum> {
  return apiPost<{ icerik: string }, Yorum>(
    `/kartlar/${kartId}/yorumlar`,
    { icerik },
    { token },
  );
}

export function yorumSil(
  kartId: number,
  yorumId: number,
  token: string,
): Promise<void> {
  return apiDelete(`/kartlar/${kartId}/yorumlar/${yorumId}`, { token });
}
