import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const KEY = 'hal_rt';

const webStorage = {
  get: async () => localStorage.getItem(KEY),
  set: async (value: string) => localStorage.setItem(KEY, value),
  clear: async () => localStorage.removeItem(KEY),
};

const nativeStorage = {
  get: () => SecureStore.getItemAsync(KEY),
  set: (value: string) => SecureStore.setItemAsync(KEY, value),
  clear: () => SecureStore.deleteItemAsync(KEY),
};

export const tokenStorage = Platform.OS === 'web' ? webStorage : nativeStorage;
