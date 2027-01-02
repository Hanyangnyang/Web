// 컴포넌트: 화면 테마 선택 드롭다운 버튼 — 기타탭 제목·설명 오른쪽
import { useEffect, useRef, useState } from 'react';
import { Moon, Sun, SunMoon, type LucideIcon } from 'lucide-react';
import { useResolvedTheme, useThemePreference } from '../../hooks/useThemePreference';
import { consumeAutoThemeHint, type ResolvedTheme, type ThemePreference } from '../../../lib/theme';

const OPTIONS: { value: ThemePreference; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: '라이트', Icon: Sun },
  { value: 'dark', label: '다크', Icon: Moon },
  { value: 'auto', label: '자동', Icon: SunMoon },
];

const AUTO_HINT_VISIBLE_MS = 3000;

type BubbleState = 'hidden' | 'visible' | 'leaving';

interface ThemeHintBubbleProps {
  state: BubbleState;
  message: string;
  onAnimationEnd: () => void;
}

// 테마 버튼 아래에 뜨는 안내 말풍선 — 첫 진입 다크 모드 안내와 자동 모드 선택 안내가 같은 모양·위치를 공유한다
export function ThemeHintBubble({ state, message, onAnimationEnd }: ThemeHintBubbleProps) {
  if (state === 'hidden') return null;
  return (
    <div
      role="status"
      onAnimationEnd={onAnimationEnd}
      className={`absolute right-0 top-full mt-2 z-40 w-max pointer-events-none ${state === 'visible' ? '[animation:fadeIn_0.3s_ease-out]' : '[animation:fadeOut_0.4s_ease-in_forwards]'}`}
    >
      <div className="relative whitespace-nowrap bg-slate-500/95 dark:bg-[rgba(71,85,105,0.95)] text-white text-[12px] font-bold px-3.5 py-2.5 rounded-card shadow-[0_12px_24px_-6px_rgba(0,0,0,0.3)] backdrop-blur-sm">
        {message}
        {/* 꼬리 — 위의 테마 버튼 가운데를 가리킨다. 색은 말풍선 본체와 같아야 한다 */}
        <span className="absolute bottom-full right-[43px] w-0 h-0 border-[6px] border-transparent border-b-slate-500/95 dark:border-b-[rgba(71,85,105,0.95)]" />
      </div>
    </div>
  );
}

function getTriggerDisplay(preference: ThemePreference, resolvedTheme: ResolvedTheme): { label: string; Icon: LucideIcon } {
  const Icon = resolvedTheme === 'dark' ? Moon : Sun;
  if (preference === 'auto') {
    return { label: resolvedTheme === 'dark' ? '다크 (자동)' : '라이트 (자동)', Icon };
  }
  return { label: preference === 'dark' ? '다크 모드' : '라이트 모드', Icon };
}

interface ThemeSelectorProps {
  onOpen?: () => void;
}

export function ThemeSelector({ onOpen }: ThemeSelectorProps) {
  const [preference, setPreference] = useThemePreference();
  const resolvedTheme = useResolvedTheme();
  const [open, setOpen] = useState(false);
  const [autoHintState, setAutoHintState] = useState<BubbleState>('hidden');
  // 버튼 연타로 '자동'을 고른 뒤 드롭다운이 닫힐 때 안내 말풍선을 띄우기 위한 플래그
  const pendingAutoHintRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 자동 선택 안내 말풍선: 3초 뒤 페이드아웃 시작
  useEffect(() => {
    if (autoHintState !== 'visible') return;
    const timer = setTimeout(() => setAutoHintState('leaving'), AUTO_HINT_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [autoHintState]);

  // 바깥 터치·스크롤·Escape 시 닫기 (SubwayDropdown과 동일한 패턴)
  useEffect(() => {
    if (!open) return;
    const close = () => {
      setOpen(false);
      if (pendingAutoHintRef.current) {
        pendingAutoHintRef.current = false;
        if (consumeAutoThemeHint()) setAutoHintState('visible');
      }
    };
    const handleOutside = (e: Event) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) close();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('scroll', handleOutside, { capture: true, passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('scroll', handleOutside, { capture: true });
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const { label, Icon } = getTriggerDisplay(preference, resolvedTheme);

  // 버튼을 누르면 드롭다운을 열면서(이미 열려 있으면 유지) 다음 옵션으로 한 번에 순환 전환한다
  const handleTriggerClick = () => {
    const currentIndex = OPTIONS.findIndex((o) => o.value === preference);
    const nextValue = OPTIONS[(currentIndex + 1) % OPTIONS.length].value;
    setPreference(nextValue);
    setAutoHintState('hidden');
    pendingAutoHintRef.current = nextValue === 'auto';
    if (!open) {
      setOpen(true);
      onOpen?.();
    }
  };

  const handleSelect = (value: ThemePreference) => {
    setPreference(value);
    pendingAutoHintRef.current = false;
    setOpen(false);
    setAutoHintState(value === 'auto' && consumeAutoThemeHint() ? 'visible' : 'hidden');
  };

  return (
    <div className="relative select-none" ref={containerRef}>
      {/* 버튼 색: 라이트에선 앱의 기본 중립 버튼(뒤로가기 버튼·학식 식당 칩)과 같은 흰 바탕 + slate-200 테두리 + text-sub,
          다크에선 primary 바탕 + 흰 글자. 테두리 두께가 모드마다 달라지지 않게 다크에서도 테두리를 두되 투명하게 한다. */}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`화면 테마 선택 (현재 ${label})`}
        onClick={handleTriggerClick}
        className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 dark:border-transparent bg-white dark:bg-primary text-text-sub dark:text-white text-[0.75rem] font-bold whitespace-nowrap shadow-[0_2px_4px_rgba(0,0,0,0.03)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-transform duration-200 active:scale-95 [-webkit-tap-highlight-color:transparent]"
      >
        {/* theme-transition-inherit: 아이콘 색이 글자와 같은 프레임에 바뀌게 한다 (이유는 index.css) */}
        <Icon size={14} strokeWidth={2.25} className="theme-transition-inherit flex-shrink-0" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="화면 테마"
          className="absolute top-[calc(100%+6px)] right-0 min-w-[116px] bg-white border border-slate-200 rounded-card shadow-[0_12px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.45)] overflow-hidden z-[200] [animation:sttDropIn_0.18s_cubic-bezier(0.16,1,0.3,1)]"
        >
          {OPTIONS.map(({ value, label: itemLabel, Icon: ItemIcon }) => {
            const selected = preference === value;
            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => handleSelect(value)}
                className={`w-full px-3.5 py-2.5 text-[0.78rem] font-bold cursor-pointer transition-colors duration-100 hover:bg-surface active:bg-surface flex items-center justify-between gap-3 ${
                  selected ? 'text-primary bg-[rgba(14,74,132,0.04)] dark:bg-primary/15' : 'text-text-sub'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ItemIcon size={14} strokeWidth={2.25} className="theme-transition-inherit" />
                  <span>{itemLabel}</span>
                </span>
                {selected && <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      <ThemeHintBubble
        state={autoHintState}
        message="이제 휴대폰 설정에 맞춰 자동으로 바뀌어요"
        onAnimationEnd={() => {
          if (autoHintState === 'leaving') setAutoHintState('hidden');
        }}
      />
    </div>
  );
}
