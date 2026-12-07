// The player's settings, for React: a component that reads them re-draws whenever one changes.
import { useSyncExternalStore } from 'react';
import { loadPrefs, subscribePrefs } from './prefs';
import type { Prefs } from '../model/settings';

export function usePrefs(): Prefs {
  return useSyncExternalStore(subscribePrefs, loadPrefs);
}
