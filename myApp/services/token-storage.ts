import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'auth.accessToken';
const REFRESH_TOKEN_KEY = 'auth.refreshToken';

function canUseWebStorage() {
  return Platform.OS === 'web' && typeof window !== 'undefined' && !!window.localStorage;
}

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    if (canUseWebStorage()) {
      try {
        return window.localStorage.getItem(ACCESS_TOKEN_KEY);
      } catch {
        return null;
      }
    }

    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    if (canUseWebStorage()) {
      try {
        return window.localStorage.getItem(REFRESH_TOKEN_KEY);
      } catch {
        return null;
      }
    }

    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },

  async setTokens(tokens: { accessToken: string; refreshToken?: string | null }): Promise<void> {
    if (canUseWebStorage()) {
      try {
        window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);

        if (tokens.refreshToken) {
          window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
        } else {
          window.localStorage.removeItem(REFRESH_TOKEN_KEY);
        }
      } catch {
        // ignore
      }
      return;
    }

    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken);

    if (tokens.refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
    } else {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  },

  async clearTokens(): Promise<void> {
    if (canUseWebStorage()) {
      try {
        window.localStorage.removeItem(ACCESS_TOKEN_KEY);
        window.localStorage.removeItem(REFRESH_TOKEN_KEY);
      } catch {
        // ignore
      }
      return;
    }

    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },
};
