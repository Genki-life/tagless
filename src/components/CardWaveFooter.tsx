import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface CardWaveFooterProps {
  waveBack: string;
  liquidGradient: string;
  arrowColor?: string;
  title: string;
  subtitle: string;
  onActionClick?: () => void;
  showArrowButton?: boolean;
  arrowAriaLabel?: string;
}

export const CardWaveFooter: React.FC<CardWaveFooterProps> = ({
  waveBack,
  liquidGradient,
  arrowColor,
  title,
  subtitle,
  onActionClick,
  showArrowButton = false,
  arrowAriaLabel = '进入详情',
}) => {
  return (
    <div className="relative z-[18] shrink-0">
      {/* Animated 2-Layer Floating Wave Cap (Exact 拆签 / FeedView Style!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[38px] left-[-6%] w-[112%] h-[40px] overflow-hidden"
      >
        <svg
          viewBox="0 0 420 46"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full animate-wave-slow"
        >
          <path
            d="M0 24 C 48 36, 96 38, 152 24 C 218 8, 258 30, 318 16 C 362 6, 392 14, 420 22 L 420 46 L 0 46 Z"
            fill={waveBack}
            fillOpacity="0.85"
          />
        </svg>
        <svg
          viewBox="0 0 420 46"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full animate-wave-mid"
        >
          <path
            d="M0 34 C 66 24, 134 40, 214 31 C 288 22, 356 41, 420 30"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.62"
            strokeWidth="1.4"
          />
        </svg>
      </div>

      {/* Liquid 135° Gradient Body + Effervescent Bubbles */}
      <div
        style={{ background: liquidGradient }}
        className="relative px-5 pt-5 pb-6 text-white"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <span className="absolute top-2.5 right-[76px] w-2 h-2 rounded-full border border-white/65 animate-bubble-rise" />
          <span className="absolute bottom-3.5 right-[94px] w-1 h-1 rounded-full bg-white/70" />
        </div>

        <div className="relative flex items-center justify-between gap-3">
          <div
            onClick={onActionClick}
            className={`min-w-0 flex-1 ${onActionClick ? 'cursor-pointer' : ''}`}
          >
            <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] leading-tight text-white truncate">
              {title}
            </h2>
            <div className="mt-1.5 font-display text-[15px] font-bold tracking-[-0.01em] tabular-nums text-white/92 truncate">
              {subtitle}
            </div>
          </div>

          {showArrowButton && onActionClick && (
            <button
              onClick={onActionClick}
              aria-label={arrowAriaLabel}
              style={{ color: arrowColor || '#5358D6' }}
              className="shrink-0 w-11 h-11 rounded-full bg-white shadow-[0_10px_24px_rgba(17,19,24,0.16)] flex items-center justify-center active:scale-92 transition-transform"
            >
              <ArrowUpRight className="w-5 h-5" strokeWidth={2.4} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
