// 테스트: ThemeSelector — 다크/라이트/자동 선택 드롭다운 및 자동 모드 시 실제 적용 테마 표시 검증
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeSelector } from './ThemeSelector';
import { resetAutoThemeHint, THEME_STORAGE_KEY } from '../../../lib/theme';

function mockMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<(e: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (_event: string, cb: (e: MediaQueryListEvent) => void) => {
      listeners.add(cb);
    },
    removeEventListener: (_event: string, cb: (e: MediaQueryListEvent) => void) => {
      listeners.delete(cb);
    },
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;

  vi.stubGlobal('matchMedia', vi.fn(() => mql));

  return {
    setMatches(next: boolean) {
      matches = next;
      const event = { matches: next, media: '(prefers-color-scheme: dark)' } as MediaQueryListEvent;
      listeners.forEach((cb) => cb(event));
    },
  };
}

function mockStorage() {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
  vi.stubGlobal('localStorage', storage);
  return storage;
}

describe('ThemeSelector', () => {
  beforeEach(() => {
    mockStorage();
    resetAutoThemeHint();
    document.documentElement.classList.remove('dark', 'theme-transition');
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('버튼을 누르면 드롭다운이 열리면서 다음 옵션(라이트→다크→자동→라이트)으로 순환 전환된다', () => {
    mockMatchMedia(false);
    render(<ThemeSelector />);

    const trigger = screen.getByRole('button', { name: /화면 테마 선택/ });
    expect(trigger.textContent).toBe('라이트 모드');
    expect(screen.queryByRole('menu')).toBeNull();

    // 1회 클릭: 라이트 → 다크 (드롭다운 열림)
    fireEvent.click(trigger);
    const items = screen.getAllByRole('menuitemradio');
    expect(items.map((el) => el.textContent)).toEqual(['라이트', '다크', '자동']);
    expect(items[1].getAttribute('aria-checked')).toBe('true');
    expect(trigger.textContent).toBe('다크 모드');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    // 2회 클릭: 다크 → 자동 (드롭다운 유지)
    fireEvent.click(trigger);
    expect(screen.getByRole('menuitemradio', { name: '자동' }).getAttribute('aria-checked')).toBe('true');
    expect(trigger.textContent).toBe('라이트 (자동)');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('auto');

    // 3회 클릭: 자동 → 라이트
    fireEvent.click(trigger);
    expect(screen.getByRole('menuitemradio', { name: '라이트' }).getAttribute('aria-checked')).toBe('true');
    expect(trigger.textContent).toBe('라이트 모드');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('드롭다운 항목을 직접 누르면 해당 모드가 적용되고 메뉴가 닫힌다', () => {
    mockMatchMedia(false);
    render(<ThemeSelector />);

    fireEvent.click(screen.getByRole('button', { name: /화면 테마 선택/ }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: '자동' }));

    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('button', { name: /화면 테마 선택/ }).textContent).toBe('라이트 (자동)');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('auto');
    expect(screen.getByRole('status').textContent).toContain('이제 휴대폰 설정에 맞춰 자동으로 바뀌어요');

    // 같은 로딩 세션에서 다시 자동을 골라도 말풍선은 한 번만 뜬다
    fireEvent.click(screen.getByRole('button', { name: /화면 테마 선택/ }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: '자동' }));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('자동 선택 시 OS가 다크모드이면 "다크 (자동)"을 표시하고, OS 테마 변경과 안내 말풍선을 반영한다', () => {
    const media = mockMatchMedia(true);
    render(<ThemeSelector />);

    // 라이트 → 다크(1회) → 자동(2회)
    const trigger = screen.getByRole('button', { name: /화면 테마 선택/ });
    fireEvent.click(trigger);
    fireEvent.click(trigger);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('auto');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(trigger.textContent).toBe('다크 (자동)');

    // 드롭다운을 닫으면 자동 안내 말풍선이 표시된다
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('이제 휴대폰 설정에 맞춰 자동으로 바뀌어요');

    // OS가 라이트로 바뀌면 버튼도 "라이트 (자동)"으로 바뀌고 dark 클래스가 빠진다
    act(() => {
      media.setMatches(false);
    });
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(trigger.textContent).toBe('라이트 (자동)');
  });

  it('메뉴 바깥을 누르거나 Escape를 누르면 닫힌다', () => {
    mockMatchMedia(false);
    render(<ThemeSelector />);

    fireEvent.click(screen.getByRole('button', { name: /화면 테마 선택/ }));
    expect(screen.getByRole('menu')).toBeTruthy();

    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /화면 테마 선택/ }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
