import { useContext } from 'react';
import { PanoContext } from '../context/PanoContext.tsx';

export function usePano() {
  const baglam = useContext(PanoContext);
  if (!baglam) {
    throw new Error('usePano() yalnızca PanoProvider içinde kullanılabilir.');
  }
  return baglam;
}
