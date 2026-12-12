import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { UserAvatar } from './UserAvatar';

export interface UrgentWishNotice {
  cardId: string;
  author: string;
  avatarSeed: string;
  title: string;
}

interface UrgentWishBannerProps {
  notice: UrgentWishNotice | null;
  visible: boolean;
  durationSec?: number;
  onClose: () => void;
  onOpenCard: (cardId: string) => void;
}

export const UrgentWishBanner: React.FC<UrgentWishBannerProps> = ({
  notice,
  visible,
  durationSec = 5,
  onClose,
  onOpenCard,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(durationSec);
  const [paused, setPaused] = useState(false);

  // Reset countdown whenever banner becomes visible
  useEffect(() => {
    if (visible && notice) {
      setSecondsLeft(durationSec);
      setPaused(false);
    }
  }, [visible, notice, durationSec]);

  // 1s countdown ticker with pause-on-hover/touch support
  useEffect(() => {
    if (!visible || !notice || paused) return;
    if (secondsLeft <= 0) {
      onClose();
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [visible, notice, paused, secondsLeft, onClose]);

  if (!notice) return null;

  return (
    <div
      aria-live="polite"
      className={`absolute top-[46px] left-3 right-3 z-[65] transition-all duration-300 ease-out ${
        visible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-6 opacity-0 pointer-events-none'
      }`}
    >
      <div
        role="button"
        tabIndex={visible ? 0 : -1}
        onClick={() => {
          onClose();
          onOpenCard(notice.cardId);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClose();
            onOpenCard(notice.cardId);
          }
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        className="w-full rounded-2xl bg-white/94 backdrop-blur-md border border-slate-200/80 shadow-[0_12px_28px_rgba(17,19,24,0.10)] px-3.5 py-3 space-y-2 cursor-pointer active:scale-[0.99] transition-transform"
      >
        {/* Row 1: Left Urgent Pill + Right Countdown (No Parentheses) & Manual Close */}
        <div className="flex items-center justify-between gap-2">
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-[#FFF2EA] text-[#D4623E] font-display text-[10.5px] font-extrabold tracking-wide">
            加急
          </span>
          <div className="shrink-0 flex items-center gap-1.5">
            <span className="font-display text-[11px] font-semibold text-[#7A8091] tabular-nums whitespace-nowrap">
              {secondsLeft}s关闭
            </span>
            <button
              type="button"
              aria-label="关闭加急通知"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="w-5 h-5 rounded-full hover:bg-black/6 text-[#7A8091] hover:text-[#181B24] flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* Row 2: User Avatar + Full Non-Truncated Request Copy (Allows Natural Wrap) */}
        <div className="flex items-center gap-2.5">
          <UserAvatar passive
            seed={notice.avatarSeed}
            alt={notice.author}
            className="w-7 h-7 ring-[1.5px] ring-white shadow-2xs shrink-0"
          />
          <div className="min-w-0 flex-1 text-[13px] font-bold text-[#181B24] leading-snug line-clamp-2">
            <span>{notice.author} 求拆签：</span>
            <span className="text-[#C85A3F]">「{notice.title}」</span>
          </div>
        </div>
      </div>
    </div>
  );
};
