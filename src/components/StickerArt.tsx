import React from 'react';
import { FeedCard } from '../types';

interface StickerArtProps {
  card: FeedCard;
  compact?: boolean;
}

/* Soft elliptical floor contact shadow positioned strictly BELOW the product (never behind text!) */
const FloorShadow: React.FC<{ widthClass?: string }> = ({ widthClass = 'w-[140px]' }) => (
  <div
    aria-hidden="true"
    style={{
      background: 'radial-gradient(ellipse at center, rgba(17, 19, 24, 0.22) 0%, rgba(17, 19, 24, 0) 72%)',
    }}
    className={`${widthClass} h-[18px] rounded-full blur-[5px] mt-1 pointer-events-none shrink-0`}
  />
);

export const StickerArt: React.FC<StickerArtProps> = ({ card, compact = false }) => {
  if (card.stickerType === 'custom' && card.customImageUrl) {
    return (
      <div className="relative flex flex-col items-center justify-center animate-sticker-float">
        <img
          src={card.customImageUrl}
          alt={card.title}
          className={`${compact ? 'w-36 h-36' : 'w-60 h-60'} object-contain rounded-[24px] transition-transform duration-300`}
        />
        <FloorShadow widthClass={compact ? 'w-[96px]' : 'w-[150px]'} />
      </div>
    );
  }

  if (card.stickerType === 'appliances') {
    return (
      <div className="relative flex flex-col items-center justify-center animate-sticker-float">
        <img
          src="./stickers/appliances.png"
          alt="复古烤面包机"
          className={`${
            compact ? 'w-[186px] h-[178px]' : 'w-[294px] h-[294px]'
          } object-contain transition-transform duration-300`}
        />
        <FloorShadow widthClass={compact ? 'w-[110px]' : 'w-[184px]'} />
      </div>
    );
  }

  if (card.stickerType === 'camera') {
    return (
      <div className="relative flex flex-col items-center justify-center animate-sticker-float">
        <img
          src="./stickers/camera.png"
          alt="复古微单"
          className={`${
            compact ? 'w-[184px] h-[152px]' : 'w-[296px] h-[244px]'
          } object-contain -rotate-2 transition-transform duration-300`}
        />
        <FloorShadow widthClass={compact ? 'w-[116px]' : 'w-[186px]'} />
      </div>
    );
  }

  if (card.stickerType === 'headphones') {
    return (
      <div className="relative flex flex-col items-center justify-center animate-sticker-float">
        <img
          src="./stickers/headphones.png"
          alt="头戴降噪耳机"
          className={`${
            compact ? 'w-[172px] h-[196px]' : 'w-[288px] h-[332px]'
          } object-contain transition-transform duration-300`}
        />
        <FloorShadow widthClass={compact ? 'w-[96px]' : 'w-[160px]'} />
      </div>
    );
  }

  if (card.stickerType === 'brush') {
    return (
      <div className="relative flex flex-col items-center justify-center w-full py-1 animate-sticker-float">
        <div className="relative flex items-center justify-center">
          <div
            className={`receipt-zig bg-white ${
              compact ? 'w-[172px] px-3 py-3' : 'w-[248px] px-4 py-4'
            } shadow-[0_14px_28px_rgba(148,96,18,0.14)] -rotate-2 transition-transform duration-300`}
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-[#646A78] tabular-nums pb-2 border-b border-dashed border-[#E2E5EC]">
              <span>{card.receiptDate || '2023.06.18'}</span>
              <span className="tracking-wider">PAID</span>
            </div>
            <div className="py-2.5">
              <div className="text-[14px] font-bold text-[#111318] leading-snug">{card.title}</div>
              <div className="text-[11px] text-[#646A78] mt-1">{card.receiptActualUse || '实际用途：刷小白鞋'}</div>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-dashed border-[#E2E5EC]">
              <span className="text-[10px] font-bold tracking-wider text-[#646A78]">TOTAL</span>
              <span className="text-[16px] font-bold text-[#111318] tabular-nums">
                ¥{(card.price || 1200).toLocaleString()}.00
              </span>
            </div>
            <div className="mt-2.5 h-6 w-full flex items-stretch justify-between gap-[1.5px] opacity-80">
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2].map((w, i) => (
                <div key={i} className="bg-[#111318]" style={{ flex: w }} />
              ))}
            </div>
            <div className="absolute top-11 right-3 border-[1.5px] border-[#D94E3B] text-[#D94E3B] text-[11px] font-bold px-2 py-0.5 rounded rotate-[-12deg] bg-white/95">
              {card.receiptStamp || '刷鞋神器'}
            </div>
          </div>

          {!compact && (
            <svg viewBox="0 0 90 90" className="w-24 h-24 absolute -right-4 -bottom-2 rotate-12" fill="none">
              <defs>
                <linearGradient id="brushGrad" x1="15" y1="15" x2="75" y2="75" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF9E8A" />
                  <stop offset="100%" stopColor="#E96A58" />
                </linearGradient>
              </defs>
              <ellipse cx="45" cy="46" rx="29" ry="31" fill="url(#brushGrad)" />
              <path d="M22 44 C26 24 64 24 68 44" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
              {[30, 38, 46, 54, 60].map((x) =>
                [30, 37, 44].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#FFFFFF" fillOpacity="0.6" />)
              )}
              <circle cx="45" cy="60" r="4.5" fill="#FFFFFF" fillOpacity="0.88" />
            </svg>
          )}
        </div>
        <FloorShadow widthClass={compact ? 'w-[110px]' : 'w-[170px]'} />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center animate-sticker-float">
      <div className={compact ? 'w-[168px] h-[168px]' : 'w-[236px] h-[236px]'}>
        <svg viewBox="0 0 180 180" className="w-full h-full -rotate-6 transition-transform duration-300" fill="none">
          <defs>
            <radialGradient id="bombBody" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#3B4254" />
              <stop offset="100%" stopColor="#161922" />
            </radialGradient>
          </defs>
          <circle cx="86" cy="100" r="54" fill="url(#bombBody)" />
          <rect x="74" y="36" width="24" height="14" rx="5" fill="#2A2F3D" />
          <path d="M86 36 C86 20 114 16 124 28" stroke="#EAAB35" strokeWidth="6" strokeLinecap="round" />
          <circle cx="128" cy="32" r="9.5" fill="#EAAB35" />
          <circle cx="68" cy="84" r="11" fill="#FFFFFF" fillOpacity="0.18" />
          <text x="86" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Plus Jakarta Sans">
            SAVE
          </text>
        </svg>
      </div>
      <FloorShadow widthClass={compact ? 'w-[92px]' : 'w-[136px]'} />
    </div>
  );
};
