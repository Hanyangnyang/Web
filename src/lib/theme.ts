// 화면 테마(라이트/다크) 설정 저장·적용.
// 다크 여부는 <html class="dark"> 하나로만 표현한다 — 색 값은 tailwind.theme.js의 CSS 변수가 이 클래스를 보고 바뀐다.
// 첫 페인트 전에 클래스를 붙이는 일은 index.html의 인라인 스크립트가 하고(흰 화면 깜빡임 방지),
// 이 모듈은 그 뒤의 변경(기타탭 버튼)을 맡는다. 저장 키와 판정 규칙은 두 곳이 같아야 한다.
// 기기의 다크모드 설정은 따라가지 않는다 — 사용자가 직접 다크를 고르기 전에는 항상 라이트다.

export type ThemePreference = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme_preference';

const listeners = new Set<() => void>();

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
  document.documentElement.classList.toggle('dark', preference === 'dark');
  listeners.forEach((notify) => notify());
}

// useSyncExternalStore용 구독 함수
export function subscribeThemePreference(notify: () => void): () => void {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}
