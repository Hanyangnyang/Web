import { useEffect } from 'react';
import { Share2 } from 'lucide-react';
import { usePostHog } from 'posthog-js/react';
import { ModalBottomSheet } from '../ui/ModalBottomSheet.js';
import { loadKakaoSdk } from '../../../lib/kakaoShare.js';
import { initSentry } from '../../../lib/sentry.js';

declare global {
  interface Window {
    Capacitor?: {
      Plugins?: {
        Share?: {
          share: (options: { text: string; dialogTitle?: string }) => Promise<void>;
        };
      };
    };
  }
}

const KakaoIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M12 3.5C7.03 3.5 3 6.75 3 10.75c0 2.6 1.63 4.89 4.1 6.24l-1.06 3.9 4.55-2.99c.45.07.9.1 1.41.1 4.97 0 9-3.25 9-7.25C21 6.75 16.97 3.5 12 3.5z"
      fill="#3A1D1D"
    />
  </svg>
);

export interface ShareSheetProps {
  cafeName: string;
  mealType: string;
  featuredItem: string | null;
  dateLabel: string;
  shareUrl: string;
  onClose: () => void;
  onCopied?: () => void;
}

export function ShareSheet({ cafeName, dateLabel, mealType, featuredItem, shareUrl, onClose, onCopied }: ShareSheetProps) {
  const posthog = usePostHog();
  const mealEmoji = mealType.includes('조식') ? '☀️' : mealType.includes('석식') ? '🌙' : mealType.includes('천원') ? '💰' : '🍴';
  const titleLine = `${dateLabel} ${cafeName} ${mealType}${mealEmoji} 공유하기`;

  const kakaoTitle = featuredItem
    ? `${dateLabel} ${cafeName} ${mealType}${mealEmoji} 메뉴는 '${featuredItem}'입니다!`
    : `${dateLabel} ${cafeName} ${mealType}${mealEmoji} 메뉴는 뭘까요?`;


  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  useEffect(() => {
    loadKakaoSdk().catch(() => {});
  }, []);

  const handleKakao = async () => {
    posthog?.capture('cafeteria_share_clicked', { method: 'kakao', cafeName, mealType });
    try {
      await loadKakaoSdk();
    } catch (e) {
      const status = window.__kakaoStatus ?? 'UNKNOWN';
      initSentry().then(Sentry => {
        Sentry.captureException(e, { tags: { source: 'kakao-share-load', status } });
      });
      if (status === 'NO_KEY') alert('앱 키가 설정되어 있지 않아요.\n[오류 코드: NO_APP_KEY]');
      else if (status === 'INIT_ERROR') alert('SDK 초기화 중 오류가 발생했어요.\n[오류 코드: INIT_ERROR]');
      else alert('카카오 SDK를 불러오지 못했어요.\n[오류 코드: SDK_NOT_LOADED]');
      return;
    }

    const execParams = (() => { try { return new URL(shareUrl).search.slice(1); } catch { return ''; } })();
    const link = {
      mobileWebUrl: shareUrl,
      webUrl: shareUrl,
      androidExecutionParams: execParams,
      iosExecutionParams: execParams,
    };

    try {
      window.Kakao!.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: kakaoTitle,
          imageUrl: 'https://www.hanyang.life/hanyang_cafeteria.jpg',
          imageWidth: 800,
          imageHeight: 480,
          link,
        },
        buttons: [{ title: '더 자세히 보기', link }],
      });
      onClose();
    } catch (e: any) {
      const code = e?.code ?? e?.status ?? 'UNKNOWN';
      initSentry().then(Sentry => {
        Sentry.captureException(e, { tags: { source: 'kakao-share-send', code } });
      });
      alert(`카카오톡 공유에 실패했어요.\n[오류 코드: ${code}]`);
    }
  };

  const handleShare = async () => {
    posthog?.capture('cafeteria_share_clicked', { method: 'native', cafeName, mealType });
    const shareText = `하냥냥 - 학식 정보\n${kakaoTitle}\n\n더 자세히 보기\n${shareUrl}`;

    const nativeShare = window.Capacitor?.Plugins?.Share;
    if (nativeShare) {
      try {
        await nativeShare.share({ text: shareText, dialogTitle: '공유하기' });
        onClose();
      } catch (e: any) {
        if (e?.message !== 'Share canceled') {
          await navigator.clipboard.writeText(shareText).catch(() => {});
          onClose();
          onCopied?.();
        }
      }
      return;
    }

    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
        onClose();
      } catch (e: any) {
        if (e.name !== 'AbortError') {
          await navigator.clipboard.writeText(shareText).catch(() => {});
          onClose();
          onCopied?.();
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        const el = document.createElement('textarea');
        el.value = shareText;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      onClose();
      onCopied?.();
    }
  };

  return (
    <ModalBottomSheet
      onRequestClose={() => {}}
      onClose={onClose}
      className="w-auto min-w-[260px] rounded-t-card px-8 pb-[calc(20px+env(safe-area-inset-bottom,0px))]"
      zIndex={1200}
      enableDragToClose={false}
      enableScrollLock={false}
    >
      <p className="text-base font-bold text-text-main text-center mb-5">{titleLine}</p>
      <div className="flex justify-center gap-6 pb-2">
        <button
          className="flex flex-col items-center gap-2 bg-none border-none cursor-pointer p-2 rounded-card transition-colors duration-150 font-[inherit] hover:bg-surface"
          onClick={handleKakao}
        >
          <div className="w-[52px] h-[52px] rounded-card flex items-center justify-center bg-[#FEE500]">
            <KakaoIcon />
          </div>
          <span className="text-xs font-semibold text-text-main">카카오톡</span>
        </button>
        <button
          className="flex flex-col items-center gap-2 bg-none border-none cursor-pointer p-2 rounded-card transition-colors duration-150 font-[inherit] hover:bg-surface"
          onClick={handleShare}
        >
          <div className="w-[52px] h-[52px] rounded-card flex items-center justify-center bg-slate-100">
            <Share2 size={20} className="text-slate-600" />
          </div>
          <span className="text-xs font-semibold text-text-main">공유하기</span>
        </button>
      </div>
    </ModalBottomSheet>
  );
}
