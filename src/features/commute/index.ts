import { useState, useSyncExternalStore } from 'react';
import { z } from 'zod';
import { stopSchema } from '@/entities/stop';
import { REGIONS } from '@/shared/api';

const STORAGE_KEY = 'bus-timing:commute:v1';
const city = z.string().refine(value => REGIONS.some(region => region.value === value));
const savedStop = z.object({ city, stop: stopSchema });
const preferencesSchema = z.object({
  stops: savedStop.array(),
  routes: z.object({ city, routeid: z.string(), name: z.string() }).array(),
  preset: savedStop.extend({
    walk: z.number().positive(),
    fast: z.number().positive(),
    buffer: z.number().nonnegative(),
  }).refine(({ walk, fast }) => fast <= walk).optional(),
});
type Preferences = z.infer<typeof preferencesSchema>;
const EMPTY: Preferences = { stops: [], routes: [] };

/** @returns The saved snapshot, or null when browser storage is unavailable. */
const readStorage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return null;
  }
};

/** @returns Cleanup for changes made in other tabs. */
const subscribe = (notify: () => void) => {
  window.addEventListener('storage', notify);
  return () => window.removeEventListener('storage', notify);
};

/** @returns Local favorites and one explicitly saved commute without departure coordinates. */
export const useCommute = () => {
  const snapshot = useSyncExternalStore(subscribe, readStorage, () => '');
  const [local, setLocal] = useState<Preferences>();
  let preferences = EMPTY;
  let storageError = snapshot === null;
  try {
    if (snapshot) preferences = preferencesSchema.parse(JSON.parse(snapshot));
  } catch {
    storageError = true;
  }

  const save = (next: Preferences) => {
    setLocal(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('storage'));
      setLocal(undefined);
    } catch {
      return;
    }
  };

  return { preferences: local ?? preferences, save, storageError: storageError || !!local };
};
