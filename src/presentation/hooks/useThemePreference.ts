// 훅: 화면 테마 설정(시스템/라이트/다크) 읽기·변경
import { useSyncExternalStore } from 'react';
import { getThemePreference, setThemePreference, subscribeThemePreference, type ThemePreference } from '../../lib/theme';

export function useThemePreference(): [ThemePreference, (preference: ThemePreference) => void] {
  const preference = useSyncExternalStore(subscribeThemePreference, getThemePreference);
  return [preference, setThemePreference];
}
