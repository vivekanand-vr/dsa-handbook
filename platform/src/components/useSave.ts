// Practice progress in this browser's localStorage, kept the same in every open tab.
import { useEffect, useState } from 'react';
import { KEY, parseSave, type Save } from '../lib/practice.ts';

export function useSave(known?: (id: string) => boolean) {
  const load = () => parseSave(localStorage.getItem(KEY), known);
  const [save, set] = useState<Save>(load);
  useEffect(() => {
    const again = (e: StorageEvent) => (e.key === KEY || e.key === null) && set(load());
    addEventListener('storage', again);
    return () => removeEventListener('storage', again);
  }, []);
  /** Changes what is stored now, not what this tab last saw. */
  const change = (next: (s: Save) => Save) => {
    const now = next(load());
    localStorage.setItem(KEY, JSON.stringify(now));
    set(now);
  };
  return [save, change] as const;
}
