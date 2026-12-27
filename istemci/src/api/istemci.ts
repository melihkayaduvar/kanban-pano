export const TABAN_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000';

export class ApiHatasi extends Error {
  status: number;
  detail: unknown;

  constructor(status: number, detail: unknown, mesaj?: string) {
    super(mesaj ?? `API hatası: ${status}`);
    this.name = 'ApiHatasi';
    this.status = status;
    this.detail = detail;
  }
}

export function hataMesajiCoz(hata: unknown, varsayilan = 'Bir hata oluştu.'): string {
  if (hata instanceof ApiHatasi) {
    if (typeof hata.detail === 'string') {
      return hata.detail;
    }
    if (
      hata.detail !== null &&
      typeof hata.detail === 'object' &&
      'detail' in hata.detail &&
      typeof (hata.detail as { detail: unknown }).detail === 'string'
    ) {
      return (hata.detail as { detail: string }).detail;
    }
    return hata.message;
  }
  if (hata instanceof Error) {
    return hata.message;
  }
  return varsayilan;
}

async function cevabiIsle<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    if (response.status === 429) {
      const bekleSaniye = response.headers.get('Retry-After');
      const mesaj = bekleSaniye
        ? `Çok fazla deneme yaptınız, ${bekleSaniye} saniye sonra tekrar deneyin.`
        : 'Çok fazla deneme yaptınız, biraz sonra tekrar deneyin.';
      throw new ApiHatasi(response.status, detail, mesaj);
    }
    throw new ApiHatasi(response.status, detail);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export interface IstekSecenekleri {
  signal?: AbortSignal;
  token?: string | null;
}

function yetkiBasligi(token?: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiGet<T>(
  yol: string,
  { signal, token }: IstekSecenekleri = {},
): Promise<T> {
  const response = await fetch(`${TABAN_URL}${yol}`, {
    signal,
    headers: yetkiBasligi(token),
  });
  return cevabiIsle<T>(response);
}

export async function apiGetBaslikli<T>(
  yol: string,
  { signal, token }: IstekSecenekleri = {},
): Promise<{ veri: T; basliklar: Headers }> {
  const response = await fetch(`${TABAN_URL}${yol}`, {
    signal,
    headers: yetkiBasligi(token),
  });
  const veri = await cevabiIsle<T>(response);
  return { veri, basliklar: response.headers };
}

export async function apiPost<TIn, TOut>(
  yol: string,
  govde: TIn,
  { signal, token }: IstekSecenekleri = {},
): Promise<TOut> {
  const response = await fetch(`${TABAN_URL}${yol}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...yetkiBasligi(token) },
    body: JSON.stringify(govde),
    signal,
  });
  return cevabiIsle<TOut>(response);
}

export async function apiPatch<TIn, TOut>(
  yol: string,
  govde: TIn,
  { signal, token }: IstekSecenekleri = {},
): Promise<TOut> {
  const response = await fetch(`${TABAN_URL}${yol}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...yetkiBasligi(token) },
    body: JSON.stringify(govde),
    signal,
  });
  return cevabiIsle<TOut>(response);
}

export async function apiDelete(
  yol: string,
  { signal, token }: IstekSecenekleri = {},
): Promise<void> {
  const response = await fetch(`${TABAN_URL}${yol}`, {
    method: 'DELETE',
    signal,
    headers: yetkiBasligi(token),
  });
  await cevabiIsle<void>(response);
}
