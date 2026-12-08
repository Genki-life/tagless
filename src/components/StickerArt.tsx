import React from 'react';
import { FeedCard } from '../types';

interface StickerArtProps {
  card: FeedCard;
  compact?: boolean;
}

export const StickerArt: React.FC<StickerArtProps> = ({ card, compact = false }) => {
  if (card.stickerType === 'custom' && card.customImageUrl) {
    return (
      <div className="relative flex items-center justify-center animate-sticker-float">
        <img
          src={card.customImageUrl}
          alt={card.title}
          className={`${compact ? 'w-36 h-36' : 'w-60 h-60'} object-cover rounded-[26px] transition-transform duration-300 ${
            card.customStickerized
              ? 'border-[6px] border-white shadow-[0_18px_36px_rgba(17,19,24,0.18)] -rotate-2 hover:rotate-0'
              : 'rounded-2xl shadow-lg'
          }`}
        />
      </div>
    );
  }

  if (card.stickerType === 'appliances') {
    return (
      <div className="relative flex items-center justify-center animate-sticker-float">
        <img
          src="./stickers/appliances.png"
          alt="吃灰小家电"
          className={`${
            compact ? 'w-[186px] h-[168px]' : 'w-[300px] h-[270px]'
          } object-contain drop-shadow-[0_22px_28px_rgba(48,54,140,0.22)] transition-transform duration-300`}
        />
      </div>
    );
  }

  if (card.stickerType === 'camera') {
    return (
      <div className="relative flex items-center justify-center animate-sticker-float">
        <img
          src="./stickers/camera.png"
          alt="复古微单"
          className={`${
            compact ? 'w-[186px] h-[156px]' : 'w-[292px] h-[238px]'
          } object-contain drop-shadow-[0_22px_28px_rgba(24,78,56,0.26)] -rotate-2 transition-transform duration-300`}
        />
      </div>
    );
  }

  if (card.stickerType === 'headphones') {
    return (
      <div
        className={`relative flex items-center justify-center ${
          compact ? 'w-[184px] h-[184px]' : 'w-[276px] h-[276px]'
        } animate-sticker-float`}
      >
        <svg
          viewBox="0 0 220 220"
          className="w-full h-full drop-shadow-[0_22px_26px_rgba(148,42,78,0.24)] -rotate-3 transition-transform duration-300"
          fill="none"
        >
          <defs>
            <linearGradient id="hpBand" x1="40" y1="30" x2="180" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDFB" />
              <stop offset="50%" stopColor="#E6E8F0" />
              <stop offset="100%" stopColor="#C1C8D8" />
            </linearGradient>
            <linearGradient id="hpCup" x1="45" y1="100" x2="90" y2="175" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#ECEFF6" />
              <stop offset="100%" stopColor="#C5CCD9" />
            </linearGradient>
            <linearGradient id="hpCushion" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF6F0" />
              <stop offset="100%" stopColor="#E7DEC9" />
            </linearGradient>
          </defs>
          <path
            d="M46 122 C46 52 174 52 174 122"
            stroke="url(#hpBand)"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M52 118 C52 62 168 62 168 118"
            stroke="#FFFFFF"
            strokeOpacity="0.78"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <rect x="42" y="108" width="9" height="30" rx="4.5" fill="#9AA3B5" />
          <rect x="169" y="108" width="9" height="30" rx="4.5" fill="#9AA3B5" />
          <rect x="30" y="116" width="42" height="70" rx="21" fill="url(#hpCup)" stroke="#B5BDCC" strokeWidth="1.5" />
          <rect x="64" y="120" width="18" height="62" rx="9" fill="url(#hpCushion)" />
          <circle cx="50" cy="142" r="3.5" fill="#8C95A8" />
          <rect x="148" y="116" width="42" height="70" rx="21" fill="url(#hpCup)" stroke="#B5BDCC" strokeWidth="1.5" />
          <rect x="138" y="120" width="18" height="62" rx="9" fill="url(#hpCushion)" />
          <circle cx="170" cy="142" r="3.5" fill="#8C95A8" />
        </svg>
      </div>
    );
  }

  if (card.stickerType === 'brush') {
    return (
      <div className="relative flex items-center justify-center w-full py-1 animate-sticker-float">
        <div
          className={`receipt-zig bg-white ${
            compact ? 'w-[172px] px-3 py-3' : 'w-[254px] px-4 py-4'
          } shadow-[0_18px_36px_rgba(148,96,18,0.22)] -rotate-2 transition-transform duration-300`}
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
          <svg
            viewBox="0 0 90 90"
            className="w-24 h-24 absolute right-1 -bottom-2 drop-shadow-[0_14px_22px_rgba(180,72,54,0.28)] rotate-12"
            fill="none"
          >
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
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center ${
        compact ? 'w-[172px] h-[172px]' : 'w-[244px] h-[244px]'
      } animate-sticker-float`}
    >
      <svg
        viewBox="0 0 180 180"
        className="w-full h-full -rotate-6 drop-shadow-[0_22px_28px_rgba(88,46,196,0.28)] transition-transform duration-300"
        fill="none"
      >
        <defs>
          <radialGradient id="bombBody" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#3B4254" />
            <stop offset="100%" stopColor="#161922" />
          </radialGradient>
        </defs>
        <circle cx="86" cy="100" r="54" fill="url(#bombBody)" />
        <rect x="74" y="36" width="24" height="14" rx="5" fill="#2A2F3D" />
        <path d="M86 36 C86 20 114 16 124 28" stroke="#EAAB35" strokeWidth="6" strokeLinecap="round" />
        <circle cx="128" cy="32" r="9.5" fill="#EAAB35" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="68" cy="84" r="11" fill="#FFFFFF" fillOpacity="0.18" />
        <text x="86" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Plus Jakarta Sans">
          SAVE
        </text>
      </svg>
    </div>
  );
};
