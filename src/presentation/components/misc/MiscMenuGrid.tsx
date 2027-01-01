// 컴포넌트: 체대 헬스장·인스타그램 등 기타 서비스 진입 그리드
import { Dumbbell, CalendarDays, ExternalLink, Laugh, Moon, Music, UsersRound } from 'lucide-react';
import { ThemeSelector } from './ThemeSelector';
import { useCoachmark } from '../playlist/shared/Coachmark';

export type MiscBoxKey = 'gym' | 'insta' | 'clubs' | 'calendar' | 'feedback' | 'playlist';

const InstagramIcon = ({ size = 24, color = 'currentColor' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const cardClass = "bg-white border border-slate-200 rounded-card aspect-square px-4 flex flex-col items-center justify-center text-center gap-3 cursor-pointer transition-all duration-200 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 hover:border-hyu-blue-light hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)] active:scale-[0.98]";

// 다크 모드 안내 말풍선을 한 번 봤는지 — 다시 안 뜨게 기기에 남겨둔다
const DARK_MODE_COACHMARK_SEEN_KEY = 'dark_mode_coachmark_seen';

interface MiscMenuGridProps {
  onBoxClick: (box: MiscBoxKey) => void;
  // 기타탭이 지금 화면에 보이는지 — 탭은 안 보일 때도 마운트돼 있어서, 말풍선이 안 보이는 곳에서 떴다 사라지지 않게 함
  isActive?: boolean;
}

export function MiscMenuGrid({ onBoxClick, isActive = false }: MiscMenuGridProps) {
  const darkModeCoachmark = useCoachmark(DARK_MODE_COACHMARK_SEEN_KEY, isActive);

  return (
    <div className="-mt-2 pb-20 [animation:slideUp_0.4s_ease-out]">
      {/* 테마 버튼은 제목 한 줄이 아니라 제목+설명 두 줄 높이의 가운데에 둔다 */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold text-text-main mb-1">기타 서비스</h2>
          <p className="text-base text-text-sub">학교 생활을 위한 유용한 기능 모음</p>
        </div>
        <div className="relative flex-shrink-0">
          <ThemeSelector />
          {/* 다크 모드 출시 안내 — 처음 한 번, 3초만 떴다 사라진다(언제 뜨고 지는지는 useCoachmark가 정함).
              모양은 셔틀 '이 출발지가 맞나요?' 말풍선과 같고, 라이트에선 그보다 밝은 회색(slate-500)을 쓴다. 버튼을 바로 눌러볼 수 있게 터치는 막지 않는다 */}
          {darkModeCoachmark.state !== 'hidden' && (
            <div
              role="status"
              onAnimationEnd={darkModeCoachmark.onAnimationEnd}
              className={`absolute right-0 top-full mt-2 z-40 w-max pointer-events-none ${darkModeCoachmark.state === 'visible' ? '[animation:fadeIn_0.3s_ease-out]' : '[animation:fadeOut_0.4s_ease-in_forwards]'}`}
            >
              <div className="relative flex items-center gap-1.5 whitespace-nowrap bg-slate-500/95 dark:bg-[rgba(71,85,105,0.95)] text-white text-[12px] font-bold px-3.5 py-2.5 rounded-card shadow-[0_12px_24px_-6px_rgba(0,0,0,0.3)] backdrop-blur-sm">
                <Moon size={14} strokeWidth={2.5} className="flex-shrink-0" />
                다크 모드가 생겼어요!
                {/* 꼬리 — 위의 테마 버튼 가운데를 가리킨다. 색은 말풍선 본체와 같아야 한다 */}
                <span className="absolute bottom-full right-[38px] w-0 h-0 border-[6px] border-transparent border-b-slate-500/95 dark:border-b-[rgba(71,85,105,0.95)]" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className={cardClass} onClick={() => onBoxClick('gym')}>
          <div className="w-14 h-14 bg-surface rounded-card flex items-center justify-center">
            <Dumbbell size={28} className="text-slate-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-[0.95rem] font-extrabold text-text-main">체대 헬스장</span>
            <span className="text-[0.8rem] text-text-sub">시간표 조회</span>
          </div>
        </div>

        <div className={cardClass} onClick={() => onBoxClick('insta')}>
          <div className="w-14 h-14 bg-surface rounded-card flex items-center justify-center">
            <InstagramIcon size={28} color="#E4405F" />
          </div>
          <div className="flex flex-col">
            <span className="text-[0.95rem] font-extrabold text-text-main">학교 인스타그램</span>
            <span className="text-[0.8rem] text-text-sub">에리카 &amp; 단과대 계정</span>
          </div>
        </div>

        <div className={cardClass} onClick={() => onBoxClick('playlist')}>
          <div className="w-14 h-14 bg-surface rounded-card flex items-center justify-center">
            <Music size={28} color="#8B5CF6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[0.95rem] font-extrabold text-text-main">에리카 플레이리스트</span>
            <span className="text-[0.8rem] text-text-sub">음악 추천 & 공유</span>
          </div>
        </div>

        <div className={cardClass} onClick={() => onBoxClick('clubs')}>
          <div className="w-14 h-14 bg-surface rounded-card flex items-center justify-center">
            <UsersRound size={28} color="#F39C12" />
          </div>
          <div className="flex flex-col">
            <span className="text-[0.95rem] font-extrabold text-text-main">중앙동아리</span>
            <span className="text-[0.8rem] text-text-sub">활동·동아리방·인스타</span>
          </div>
        </div>

        <div className={cardClass} onClick={() => onBoxClick('calendar')}>
          <div className="w-14 h-14 bg-surface rounded-card flex items-center justify-center">
            <CalendarDays size={28} className="text-primary" />
          </div>
          <div className="flex flex-col">
            <span className="text-[0.95rem] font-extrabold text-text-main inline-flex items-center justify-center gap-0.5">
              학사 일정
              <ExternalLink size={14} strokeWidth={2.75} style={{ opacity: 0.8 }} />
            </span>
            <span className="text-[0.8rem] text-text-sub">에리카 학사 캘린더</span>
          </div>
        </div>

        <div className={cardClass} onClick={() => onBoxClick('feedback')}>
          <div className="w-14 h-14 bg-surface rounded-card flex items-center justify-center">
            <Laugh size={28} color="#3b82f6" />
          </div>
          <div className="flex flex-col">
            <span className="text-[0.95rem] font-extrabold text-text-main">피드백 하기</span>
            <span className="text-[0.8rem] text-text-sub">작은 의견도 큰 힘이 돼요:)</span>
          </div>
        </div>
      </div>

      <div className="mt-4 text-center">
        <a
          href="https://app.notion.com/p/361325c5461f80aa8463ee5ae404d4ba?source=copy_link"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[0.78rem] text-text-hint underline underline-offset-2 hover:text-primary"
        >
          개인정보처리방침
        </a>
      </div>
    </div>
  );
}
