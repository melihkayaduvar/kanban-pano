import { useContext } from 'react';
import { OturumContext } from '../context/OturumContext.tsx';

export function useOturum() {
  const baglam = useContext(OturumContext);
  if (!baglam) {
    throw new Error('useOturum() yalnızca OturumProvider içinde kullanılabilir.');
  }
  return baglam;
}
