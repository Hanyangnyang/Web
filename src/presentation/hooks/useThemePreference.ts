// 훅: 화면 테마 설정(라이트/다크/자동) 읽기·변경 및 실제 적용 테마 구독
import { useSyncExternalStore } from 'react';
import {
  getResolvedTheme,
  getThemePreference,
  setThemePreference,
  subscribeThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from '../../lib/theme';

export function useThemePreference(): [ThemePreference, (preference: ThemePreference) => void] {
  const preference = useSyncExternalStore(subscribeThemePreference, getThemePreference);
  return [preference, setThemePreference];
}

export function useResolvedTheme(): ResolvedTheme {
  return useSyncExternalStore(subscribeThemePreference, getResolvedTheme);
}
