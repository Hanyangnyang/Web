// 컴포넌트: 화면 테마(라이트 모드 / 다크 모드) 전환 버튼 — 기타탭 제목 줄 오른쪽
import { Moon, Sun, type LucideIcon } from 'lucide-react';
import { useThemePreference } from '../../hooks/useThemePreference';
import type { ThemePreference } from '../../../lib/theme';

const OPTIONS: { value: ThemePreference; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: '라이트 모드', Icon: Sun },
  { value: 'dark', label: '다크 모드', Icon: Moon },
];

export function ThemeSelector() {
  const [preference, setPreference] = useThemePreference();

  return (
    <div role="radiogroup" aria-label="화면 테마" className="flex bg-slate-100 p-[3px] rounded-xl">
      {OPTIONS.map(({ value, label, Icon }) => {
        const selected = preference === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setPreference(value)}
            className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-[9px] text-[0.75rem] font-bold whitespace-nowrap transition-colors duration-200 ${selected ? 'bg-primary text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]' : 'text-text-sub'}`}
          >
            <Icon size={14} strokeWidth={2.25} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
