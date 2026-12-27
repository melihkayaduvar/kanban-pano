import { BrowserRouter, Route, Routes } from 'react-router';
import { OturumProvider } from './context/OturumContext.tsx';
import { Duzen } from './bilesenler/Duzen.tsx';
import { KorumaliRota } from './bilesenler/KorumaliRota.tsx';
import { GirisSayfasi } from './sayfalar/GirisSayfasi.tsx';
import { KayitSayfasi } from './sayfalar/KayitSayfasi.tsx';
import { PanolarimSayfasi } from './sayfalar/PanolarimSayfasi.tsx';
import { PanoSayfasi } from './sayfalar/PanoSayfasi.tsx';
import { PanoAyarlariSayfasi } from './sayfalar/PanoAyarlariSayfasi.tsx';
import { BanaAtananlarSayfasi } from './sayfalar/BanaAtananlarSayfasi.tsx';
import { YonetimPaneli } from './sayfalar/YonetimPaneli.tsx';
import { BulunamadiSayfasi } from './sayfalar/BulunamadiSayfasi.tsx';

export function App() {
  return (
    <BrowserRouter>
      <OturumProvider>
        <Routes>
          <Route element={<Duzen />}>
            <Route path="giris" element={<GirisSayfasi />} />
            <Route path="kayit" element={<KayitSayfasi />} />
            <Route
              index
              element={
                <KorumaliRota>
                  <PanolarimSayfasi />
                </KorumaliRota>
              }
            />
            <Route
              path="panolar/:id"
              element={
                <KorumaliRota>
                  <PanoSayfasi />
                </KorumaliRota>
              }
            />
            <Route
              path="panolar/:id/ayarlar"
              element={
                <KorumaliRota>
                  <PanoAyarlariSayfasi />
                </KorumaliRota>
              }
            />
            <Route
              path="atananlar"
              element={
                <KorumaliRota>
                  <BanaAtananlarSayfasi />
                </KorumaliRota>
              }
            />
            <Route
              path="yonetim"
              element={
                <KorumaliRota rolGerekli="yonetici">
                  <YonetimPaneli />
                </KorumaliRota>
              }
            />
            <Route path="*" element={<BulunamadiSayfasi />} />
          </Route>
        </Routes>
      </OturumProvider>
    </BrowserRouter>
  );
}
