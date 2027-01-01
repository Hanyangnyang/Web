// 화면 테마(라이트/다크) 설정 저장·적용.
// 다크 여부는 <html class="dark"> 하나로만 표현한다 — 색 값은 tailwind.theme.js의 CSS 변수가 이 클래스를 보고 바뀐다.
// 첫 페인트 전에 클래스를 붙이는 일은 index.html의 인라인 스크립트가 하고(흰 화면 깜빡임 방지),
// 이 모듈은 그 뒤의 변경(설정 변경, 기기 다크모드 전환)을 맡는다. 저장 키와 판정 규칙은 두 곳이 같아야 한다.

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme_preference';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();

const isThemePreference = (value: unknown): value is ThemePreference =>
  value === 'system' || value === 'light' || value === 'dark';

// 저장된 설정이 없거나 읽을 수 없으면(사파리 개인정보 보호 모드 등) 기기 설정을 따른다
export function getThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference !== 'system') return preference;
  return window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light';
}

export function applyTheme(preference: ThemePreference = getThemePreference()): void {
  document.documentElement.classList.toggle('dark', resolveTheme(preference) === 'dark');
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // 저장에 실패해도 이번 세션에는 적용한다
  }
  applyTheme(preference);
  listeners.forEach((notify) => notify());
}

// useSyncExternalStore용 구독 함수
export function subscribeThemePreference(notify: () => void): () => void {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

// '시스템' 설정일 때 기기 다크모드가 바뀌면 바로 따라가게 한다. 앱 시작 시 한 번 호출
export function watchSystemTheme(): void {
  const media = window.matchMedia?.(DARK_QUERY);
  media?.addEventListener?.('change', () => {
    if (getThemePreference() === 'system') applyTheme('system');
  });
}
