import type { Kullanici } from '../tipler.ts';
import { apiPost, ApiHatasi, TABAN_URL } from './istemci.ts';

export interface TokenCevabi {
  accessToken: string;
  tokenType: string;
}

export async function girisYap(
  kullaniciAdi: string,
  sifre: string,
): Promise<TokenCevabi> {
  const govde = new URLSearchParams({ username: kullaniciAdi, password: sifre });
  const response = await fetch(`${TABAN_URL}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: govde,
  });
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
  const veri = (await response.json()) as { access_token: string; token_type: string };
  return { accessToken: veri.access_token, tokenType: veri.token_type };
}

export interface KullaniciKayitGirdisi {
  kullaniciAdi: string;
  sifre: string;
}

export function kayitOl(girdi: KullaniciKayitGirdisi): Promise<Kullanici> {
  return apiPost<KullaniciKayitGirdisi, Kullanici>('/auth/kayit', girdi);
}
