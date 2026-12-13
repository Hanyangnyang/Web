// 컴포넌트: 소식탭 학사일정 카드 — 지금 진행 중인 일정과 곧 있을 일정을 보여주고, 누르면 학사 캘린더 웹으로 이동
// TODO: 지금은 UI 확인용 더미 데이터. 일정 목록 API(또는 app_config)가 정해지면 schedule prop으로 교체
import type { KeyboardEvent } from 'react';
import { CalendarDays, ChevronRight } from 'lucide-react';

export interface AcademicScheduleItem {
  date: string;   // 'MM.DD' 표시용
  title: string;
  status: string; // '진행 중' | 'D-8' 등 표시용
}

export interface AcademicScheduleData {
  title: string;
  range: string; // '전체 · 12.01 - 12.29' 표시용
  upcoming: AcademicScheduleItem[];
}

interface AcademicScheduleCardProps {
  schedule: AcademicScheduleData;
  onClick: () => void;
}

export function AcademicScheduleCard({ schedule, onClick }: AcademicScheduleCardProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`학사일정 ${schedule.title}, 캘린더 열기`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      // 학술정보관 열람실 카드(LibraryStatusCard)와 같은 카드 껍데기·헤더 톤
      className="cursor-pointer select-none bg-white/90 backdrop-blur-xl border border-slate-200/90 rounded-2xl p-4 shadow-[0_8px_30px_-4px_rgba(15,23,42,0.06),0_2px_8px_-2px_rgba(15,23,42,0.04),0_0_0_1px_rgba(15,23,42,0.03)] transition-opacity active:opacity-80"
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-blue-50 border border-blue-100/80 flex items-center justify-center text-[#0E4A84] flex-shrink-0">
            <CalendarDays size={14} />
          </div>
          <h3 className="text-[0.88rem] font-extrabold text-slate-800">학사 일정</h3>
        </div>
        <span className="flex items-center text-[11px] font-semibold text-slate-400">
          캘린더 보기
          <ChevronRight size={13} strokeWidth={2.6} />
        </span>
      </div>

      {/* 대표 일정 */}
      <p className="text-[0.95rem] font-extrabold leading-snug text-[#0E4A84] break-keep">{schedule.title}</p>
      <p className="mt-1 text-[11px] font-semibold text-slate-400">{schedule.range}</p>

      {schedule.upcoming.length > 0 && (
        <ul className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2">
          {schedule.upcoming.map((item) => (
            <li key={`${item.date}-${item.title}`} className="flex items-center gap-2.5 text-[0.8rem]">
              <span className="w-9 flex-shrink-0 text-[11px] font-semibold text-slate-400">{item.date}</span>
              <span className="min-w-0 flex-1 truncate font-bold text-slate-700">{item.title}</span>
              <span className={`flex-shrink-0 text-[11px] font-bold ${item.status === '진행 중' ? 'text-emerald-600' : 'text-[#0E4A84]'}`}>{item.status}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
