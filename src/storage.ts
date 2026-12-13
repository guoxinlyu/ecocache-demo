import AsyncStorage from '@react-native-async-storage/async-storage';
import { Progress } from './types';

const KEY = 'ecocache.progress.v1';

export const emptyProgress = (): Progress => ({
  anchor: null,
  discoveries: {},
});

export async function loadProgress(): Promise<Progress> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) {
    return emptyProgress();
  }
  try {
    const parsed = JSON.parse(raw) as Progress;
    if (!parsed || typeof parsed !== 'object' || !parsed.discoveries) {
      return emptyProgress();
    }
    return {
      anchor: parsed.anchor ?? null,
      discoveries: parsed.discoveries,
    };
  } catch {
    return emptyProgress();
  }
}

export async function saveProgress(progress: Progress): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(progress));
}
