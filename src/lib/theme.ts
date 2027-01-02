// 화면 테마(라이트/다크/자동) 설정 저장·적용.
// 다크 여부는 <html class="dark"> 하나로만 표현한다 — 색 값은 tailwind.theme.js의 CSS 변수가 이 클래스를 보고 바뀐다.
// 첫 페인트 전에 클래스를 붙이는 일은 index.html의 인라인 스크립트가 하고(흰 화면 깜빡임 방지),
// 이 모듈은 그 뒤의 변경(기타탭 메뉴, 자동 모드일 때 OS 테마 변경)을 맡는다. 저장 키와 판정 규칙은 두 곳이 같아야 한다.

export type ThemePreference = 'light' | 'dark' | 'auto';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme_preference';

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';
const listeners = new Set<() => void>();
// localStorage 접근이 막힌 환경(사파리 개인정보 보호 모드 등)에서도 이번 세션 선택을 유지하기 위한 폴백
let fallbackPreference: ThemePreference = 'light';
// 자동 모드 안내 말풍선은 앱 로딩 1회당 최대 한 번만 노출한다 (새로고침 전까지 재노출 방지)
let autoHintShown = false;

export function consumeAutoThemeHint(): boolean {
  if (autoHintShown) return false;
  autoHintShown = true;
  return true;
}

export function resetAutoThemeHint(): void {
  autoHintShown = false;
}

// 테마가 바뀌는 동안만 <html>에 붙는 클래스 — index.css가 이 클래스를 보고 모든 요소의 색을 천천히 넘긴다.
// 평소 전환(버튼 0.2초 등)은 건드리지 않으려고 바뀌는 순간에만 붙였다 뗀다. 시간은 index.css의 값과 같아야 한다
const THEME_TRANSITION_CLASS = 'theme-transition';
const THEME_TRANSITION_MS = 450;
let transitionTimer: ReturnType<typeof setTimeout> | undefined;

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
  return window.matchMedia(DARK_MEDIA_QUERY).matches ? 'dark' : 'light';
}

// 저장된 값이 'dark'·'auto'일 때만 그대로 쓰고, 없거나 읽을 수 없으면(사파리 개인정보 보호 모드 등) 폴백값 사용
export function getThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'auto') return stored;
    return 'light';
  } catch {
    return fallbackPreference;
  }
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === 'auto' ? getSystemTheme() : preference;
}

export function getResolvedTheme(): ResolvedTheme {
  return resolveTheme(getThemePreference());
}

function applyDarkClass(isDark: boolean): void {
  const root = document.documentElement;
  if (root.classList.contains('dark') === isDark) return;
  root.classList.add(THEME_TRANSITION_CLASS);
  root.classList.toggle('dark', isDark);
  // 전환 중에 다시 누르면 앞의 타이머가 클래스를 먼저 떼어 버리지 않게 새로 잰다
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(() => root.classList.remove(THEME_TRANSITION_CLASS), THEME_TRANSITION_MS + 50);
}

export function setThemePreference(preference: ThemePreference): void {
  fallbackPreference = preference;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // 저장에 실패해도 fallbackPreference로 이번 세션에는 유지한다
  }
  applyDarkClass(resolveTheme(preference) === 'dark');
  listeners.forEach((notify) => notify());
}

let mediaQueryList: MediaQueryList | null = null;
const handleSystemThemeChange = () => {
  if (getThemePreference() !== 'auto') return;
  applyDarkClass(getSystemTheme() === 'dark');
  listeners.forEach((notify) => notify());
};

// useSyncExternalStore용 구독 함수 — 구독자가 있는 동안 OS 테마 변경도 함께 감시한다
export function subscribeThemePreference(notify: () => void): () => void {
  if (listeners.size === 0 && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    mediaQueryList = window.matchMedia(DARK_MEDIA_QUERY);
    mediaQueryList.addEventListener?.('change', handleSystemThemeChange);
  }
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0 && mediaQueryList) {
      mediaQueryList.removeEventListener?.('change', handleSystemThemeChange);
      mediaQueryList = null;
    }
  };
}
