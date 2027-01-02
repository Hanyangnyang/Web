// 컴포넌트: "일반 버스" 화면 전체 (정류소 목록 + 절전 배너 + 새로고침)
import type { Dispatch, SetStateAction } from 'react';
import { RefreshCw } from 'lucide-react';
import type { TickingBusArrival } from '../../../domain/entities/PublicBus.js';
import { ViewModeToggle } from './ViewModeToggle.jsx';
import { BusStopCard } from './BusStopCard.jsx';

interface PublicBusSectionProps {
  viewMode: 'shuttle' | 'bus';
  setViewMode: (mode: 'shuttle' | 'bus') => void;
  isUserActive: boolean;
  sortedStops: string[];
  activeStops: string[];
  expandedStops: Record<string, boolean>;
  setExpandedStops: Dispatch<SetStateAction<Record<string, boolean>>>;
  favorites: string[];
  setFavorites: Dispatch<SetStateAction<string[]>>;
  busArrivals: Record<string, TickingBusArrival[]>;
  isBusLoading: Record<string, boolean>;
  isBusError: Record<string, boolean>;
  userCoords: { latitude: number; longitude: number } | null;
  closestStopName: string | null;
  isManualRefreshing: boolean;
  handleManualRefresh: () => void;
}

export function PublicBusSection({
  viewMode, setViewMode,
  isUserActive,
  sortedStops,
  activeStops,
  expandedStops, setExpandedStops,
  favorites, setFavorites,
  busArrivals,
  isBusLoading,
  isBusError,
  userCoords,
  closestStopName,
  isManualRefreshing,
  handleManualRefresh,
}: PublicBusSectionProps) {
  const handleToggleExpand = (stopName: string) => {
    const willExpand = !expandedStops[stopName];
    setExpandedStops(prev => ({ ...prev, [stopName]: willExpand }));
  };

  const handleToggleFavorite = (stopName: string) => {
    setFavorites(prev =>
      prev.includes(stopName)
        ? prev.filter(s => s !== stopName)
        : [...prev, stopName]
    );
  };

  return (
    <div className="pb-36 [animation:slideUp_0.4s_ease-out]">
      {/* 고정 상단 필터 영역 */}
      <div className="sticky top-0 bg-surface/80 backdrop-blur-xl z-[100] -mx-4 px-4 py-4 rounded-b-xl border-b border-slate-200/50 shadow-[0_4px_12px_rgba(0,0,0,0.03)] mb-3">
        <div className="flex items-center justify-between">
          <span className="text-2xl font-extrabold text-text-main">정류소</span>
          <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
        </div>
      </div>

      {/* 절전 모드 알림 배너 (grid-rows 트랜지션으로 부드럽게 접히고 펼쳐짐) */}
      <div className={`accordion-content ${!isUserActive ? 'expanded' : ''}`}>
        <div className="accordion-inner">
          <div className={`bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold px-4 py-2.5 rounded-card text-center mb-3 transition-opacity duration-300 ${!isUserActive ? 'opacity-100' : 'opacity-0'}`}>
            데이터와 배터리 절약을 위해 실시간 업데이트를 일시 정지했습니다. 화면을 움직이거나 터치하면 재개합니다.
          </div>
        </div>
      </div>

      {/* 정류장별 버스 도착 정보 목록 */}
      <div className="space-y-3">
        {sortedStops
          .filter(stopName => activeStops.includes(stopName))
          .map(stopName => (
            <BusStopCard
              key={stopName}
              stopName={stopName}
              isExpanded={!!expandedStops[stopName]}
              isFav={favorites.includes(stopName)}
              isClosest={closestStopName === stopName}
              arrivals={busArrivals[stopName] || []}
              isLoading={!!isBusLoading[stopName]}
              isError={!!isBusError[stopName]}
              hasLoadedOnce={busArrivals[stopName] !== undefined}
              userCoords={userCoords}
              onToggleExpand={handleToggleExpand}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
      </div>

      {/* 수동 새로고침 버튼 — 다크에선 카드색 바탕이 배경에 묻혀서, 파란 바탕 + 흰 아이콘으로 띄운다 */}
      <button
        onClick={handleManualRefresh}
        disabled={isManualRefreshing}
        aria-label="버스 도착정보 새로고침"
        className="fixed bottom-[calc(24px+64px+24px+env(safe-area-inset-bottom))] right-[max(2.75rem,calc(50%-168px))] w-12 h-12 rounded-full bg-white dark:bg-primary border-[1.5px] border-primary/40 dark:border-transparent shadow-[0_4px_16px_rgba(0,0,0,0.12)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.45)] flex items-center justify-center z-[999] cursor-pointer transition-transform duration-150 active:scale-90 disabled:cursor-not-allowed"
      >
        <RefreshCw size={20} className={`text-primary dark:text-white ${isManualRefreshing ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
}
