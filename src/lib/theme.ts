// 화면 테마(라이트/다크) 설정 저장·적용.
// 다크 여부는 <html class="dark"> 하나로만 표현한다 — 색 값은 tailwind.theme.js의 CSS 변수가 이 클래스를 보고 바뀐다.
// 첫 페인트 전에 클래스를 붙이는 일은 index.html의 인라인 스크립트가 하고(흰 화면 깜빡임 방지),
// 이 모듈은 그 뒤의 변경(기타탭 버튼)을 맡는다. 저장 키와 판정 규칙은 두 곳이 같아야 한다.
// 기기의 다크모드 설정은 따라가지 않는다 — 사용자가 직접 다크를 고르기 전에는 항상 라이트다.

export type ThemePreference = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme_preference';

const listeners = new Set<() => void>();

// 테마가 바뀌는 동안만 <html>에 붙는 클래스 — index.css가 이 클래스를 보고 모든 요소의 색을 천천히 넘긴다.
// 평소 전환(버튼 0.2초 등)은 건드리지 않으려고 바뀌는 순간에만 붙였다 뗀다. 시간은 index.css의 값과 같아야 한다
const THEME_TRANSITION_CLASS = 'theme-transition';
const THEME_TRANSITION_MS = 450;
let transitionTimer: ReturnType<typeof setTimeout> | undefined;

// 저장된 값이 'dark'일 때만 다크. 값이 없거나 읽을 수 없으면(사파리 개인정보 보호 모드 등) 라이트
export function getThemePreference(): ThemePreference {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // 저장에 실패해도 이번 세션에는 적용한다
  }
  const root = document.documentElement;
  root.classList.add(THEME_TRANSITION_CLASS);
  root.classList.toggle('dark', preference === 'dark');
  // 전환 중에 다시 누르면 앞의 타이머가 클래스를 먼저 떼어 버리지 않게 새로 잰다
  clearTimeout(transitionTimer);
  transitionTimer = setTimeout(() => root.classList.remove(THEME_TRANSITION_CLASS), THEME_TRANSITION_MS + 50);
  listeners.forEach((notify) => notify());
}

// useSyncExternalStore용 구독 함수
export function subscribeThemePreference(notify: () => void): () => void {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}
