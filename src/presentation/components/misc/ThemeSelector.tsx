// 컴포넌트: 화면 테마(시스템 설정 / 라이트 / 다크) 선택 — 기타탭 하단
import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useThemePreference } from '../../hooks/useThemePreference';
import type { ThemePreference } from '../../../lib/theme';

const OPTIONS: { value: ThemePreference; label: string; Icon: LucideIcon }[] = [
  { value: 'system', label: '시스템 설정', Icon: Monitor },
  { value: 'light', label: '라이트', Icon: Sun },
  { value: 'dark', label: '다크', Icon: Moon },
];

export function ThemeSelector() {
  const [preference, setPreference] = useThemePreference();

  return (
    <div className="mt-4 bg-white border border-slate-200 rounded-card px-4 py-3.5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
      <span className="block text-[0.95rem] font-extrabold text-text-main mb-2.5">화면 테마</span>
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
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[9px] text-[0.8rem] font-bold transition-colors duration-200 ${selected ? 'bg-primary text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]' : 'text-text-sub'}`}
            >
              <Icon size={15} strokeWidth={2.25} />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
