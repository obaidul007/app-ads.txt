import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_ECC, EccLevel } from '@/lib/qr/ecc';
import { colors } from '@/ui/tokens';

/**
 * User preferences persisted on-device via AsyncStorage (plan §3).
 *
 * These are the generator defaults a returning user expects to find restored.
 * Nothing here leaves the device.
 */
export interface Preferences {
  foreground: string;
  background: string;
  size: number;
  ecc: EccLevel;
  quietZone: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  foreground: colors.qrForeground,
  background: colors.qrBackground,
  size: 512,
  ecc: DEFAULT_ECC,
  quietZone: true,
};

const KEY = 'qrstudio.preferences.v1';

export async function loadPreferences(): Promise<Preferences> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function savePreferences(prefs: Preferences): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // Preferences are a convenience; a write failure is non-fatal.
  }
}
