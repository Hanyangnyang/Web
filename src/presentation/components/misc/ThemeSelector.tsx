// 컴포넌트: 화면 테마 전환 버튼 — 기타탭 제목·설명 오른쪽
import { Moon, Sun, type LucideIcon } from 'lucide-react';
import { useThemePreference } from '../../hooks/useThemePreference';
import type { ThemePreference } from '../../../lib/theme';

// 버튼 색: 라이트에선 앱의 기본 중립 버튼(뒤로가기 버튼·학식 식당 칩)과 같은 흰 바탕 + slate-200 테두리 + text-sub,
// 다크에선 primary 바탕 + 흰 글자. 테두리 두께가 모드마다 달라지지 않게 다크에서도 테두리를 두되 투명하게 한다.
// 버튼에는 "지금 모드"를 적고, 누르면 반대 모드로 바뀐다 — 라이트 화면에선 '라이트 모드'(해), 다크 화면에선 '다크 모드'(달)
const MODE: Record<ThemePreference, { label: string; Icon: LucideIcon; next: ThemePreference }> = {
  light: { label: '라이트 모드', Icon: Sun, next: 'dark' },
  dark: { label: '다크 모드', Icon: Moon, next: 'light' },
};

export function ThemeSelector() {
  const [preference, setPreference] = useThemePreference();
  const { label, Icon, next } = MODE[preference];

  return (
    <button
      type="button"
      aria-label={`${MODE[next].label}로 전환`}
      onClick={() => setPreference(next)}
      className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 dark:border-transparent bg-white dark:bg-primary text-text-sub dark:text-white text-[0.75rem] font-bold whitespace-nowrap shadow-[0_2px_4px_rgba(0,0,0,0.03)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-transform duration-200 active:scale-95 [-webkit-tap-highlight-color:transparent]"
    >
      {/* theme-transition-inherit: 아이콘 색이 글자와 같은 프레임에 바뀌게 한다 (이유는 index.css) */}
      <Icon size={14} strokeWidth={2.25} className="theme-transition-inherit" />
      {label}
    </button>
  );
}
