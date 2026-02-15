import * as SecureStore from 'expo-secure-store';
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

async function loadPreferenceOnce() {
  if (prefLoaded) return;
  prefLoaded = true;

  try {
    const raw = await SecureStore.getItemAsync(PREF_KEY);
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
  try {
    if (pref === null) {
      await SecureStore.deleteItemAsync(PREF_KEY);
    } else {
      await SecureStore.setItemAsync(PREF_KEY, pref);
    }
  } catch {
    // ignore
  }
  notify();
}

export function useColorScheme(): 'light' | 'dark' {
  const system = useRNColorScheme();
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    let mounted = true;

    (async () => {
      await loadPreferenceOnce();
      if (mounted) forceUpdate((x) => x + 1);
    })();

    const onChange = () => forceUpdate((x) => x + 1);
    listeners.add(onChange);
    return () => {
      mounted = false;
      listeners.delete(onChange);
    };
  }, []);

  return (currentPref ?? system ?? 'light') as 'light' | 'dark';
}
