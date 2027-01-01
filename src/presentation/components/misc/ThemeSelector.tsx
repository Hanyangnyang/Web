// 컴포넌트: 화면 테마 전환 버튼 — 기타탭 제목·설명 오른쪽
import { Moon, Sun, type LucideIcon } from 'lucide-react';
import { useThemePreference } from '../../hooks/useThemePreference';
import type { ThemePreference } from '../../../lib/theme';

// 버튼 색: 라이트에선 플레이리스트의 선택된 칩과 같은 연한 파랑(primary-soft), 다크에선 primary.
// 라이트의 진한 남색(primary)은 제목 옆에서 너무 무거워 보여서 쓰지 않는다.
// 버튼에는 "누르면 바뀔 모드"를 적는다 — 라이트 화면에선 '다크 모드', 다크 화면에선 '라이트 모드'
const NEXT: Record<ThemePreference, { value: ThemePreference; label: string; Icon: LucideIcon }> = {
  light: { value: 'dark', label: '다크 모드', Icon: Moon },
  dark: { value: 'light', label: '라이트 모드', Icon: Sun },
};

export function ThemeSelector() {
  const [preference, setPreference] = useThemePreference();
  const { value, label, Icon } = NEXT[preference];

  return (
    <button
      type="button"
      aria-label={`${label}로 전환`}
      onClick={() => setPreference(value)}
      className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-primary-soft dark:bg-primary text-white text-[0.75rem] font-bold whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-transform duration-200 active:scale-95 [-webkit-tap-highlight-color:transparent]"
    >
      <Icon size={14} strokeWidth={2.25} />
      {label}
    </button>
  );
}
