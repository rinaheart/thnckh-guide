import { useEffect, useState } from 'react';

export function useLocalStorageState<T>(
  key: string,
  initialFactory: () => T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return initialFactory();
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return initialFactory();
      const parsed = JSON.parse(raw) as Partial<T>;
      return { ...initialFactory(), ...parsed };
    } catch {
      return initialFactory();
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private browsing errors
    }
  }, [key, state]);

  return [state, setState];
}
