import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

type ColorSchemePreference = 'light' | 'dark' | null;

const PREF_KEY = 'ui.colorSchemePreference';

let currentPref: ColorSchemePreference = null;
let prefLoaded = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function canUseWebStorage() {
  return typeof window !== 'undefined' && !!window.localStorage;
}

function loadPreferenceOnce() {
  if (prefLoaded) return;
  prefLoaded = true;

  if (!canUseWebStorage()) return;

  try {
    const raw = window.localStorage.getItem(PREF_KEY);
    if (raw === 'light' || raw === 'dark') {
      currentPref = raw;
    }
  } catch {
    // ignore
  }
}

export function getColorSchemePreference(): ColorSchemePreference {
  return currentPref;
}

export async function setColorSchemePreference(pref: ColorSchemePreference): Promise<void> {
  currentPref = pref;
  if (canUseWebStorage()) {
    try {
      if (pref === null) {
        window.localStorage.removeItem(PREF_KEY);
      } else {
        window.localStorage.setItem(PREF_KEY, pref);
      }
    } catch {
      // ignore
    }
  }
  notify();
}

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
export function useColorScheme() {
  const [hasHydrated, setHasHydrated] = useState(false);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    loadPreferenceOnce();
    const onChange = () => forceUpdate((x) => x + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const colorScheme = useRNColorScheme();

  if (!hasHydrated) return 'light';
  return (currentPref ?? colorScheme ?? 'light') as 'light' | 'dark';
}
