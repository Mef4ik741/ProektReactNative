import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AVATAR_URI_KEY = 'profile.avatarUri';

function canUseWebStorage() {
  return Platform.OS === 'web' && typeof window !== 'undefined' && !!window.localStorage;
}

export const avatarStorage = {
  async getAvatarUri(): Promise<string | null> {
    if (canUseWebStorage()) {
      try {
        return window.localStorage.getItem(AVATAR_URI_KEY);
      } catch {
        return null;
      }
    }

    return SecureStore.getItemAsync(AVATAR_URI_KEY);
  },

  async setAvatarUri(uri: string | null): Promise<void> {
    if (canUseWebStorage()) {
      try {
        if (uri) window.localStorage.setItem(AVATAR_URI_KEY, uri);
        else window.localStorage.removeItem(AVATAR_URI_KEY);
      } catch {
        // ignore
      }
      return;
    }

    if (uri) {
      await SecureStore.setItemAsync(AVATAR_URI_KEY, uri);
    } else {
      await SecureStore.deleteItemAsync(AVATAR_URI_KEY);
    }
  },
};
