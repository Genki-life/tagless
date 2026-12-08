import React from 'react';
import { FeedCard } from '../types';

interface StickerArtProps {
  card: FeedCard;
  compact?: boolean;
}

export const StickerArt: React.FC<StickerArtProps> = ({ card, compact = false }) => {
  const sizeClass = compact ? 'w-32 h-32' : 'w-52 h-52';

  if (card.stickerType === 'custom' && card.customImageUrl) {
    return (
      <div className="relative flex items-center justify-center">
        <img
          src={card.customImageUrl}
          alt={card.title}
          className={`${compact ? 'w-28 h-28' : 'w-44 h-44'} object-cover rounded-[22px] transition-transform duration-300 ${
            card.customStickerized
              ? 'border-[6px] border-white shadow-[0_14px_28px_rgba(17,19,24,0.16)] -rotate-3 hover:rotate-0'
              : 'rounded-2xl shadow-md'
          }`}
        />
        {card.price && (
          <span className="absolute -bottom-2 -right-2 bg-[#111318] text-white text-[12px] font-semibold px-2.5 py-1 rounded-full tabular-nums shadow-sm">
            ¥{card.price.toLocaleString()}
          </span>
        )}
      </div>
    );
  }

  if (card.stickerType === 'appliances') {
    return (
      <div className="relative flex items-center justify-center animate-sticker-float">
        <img
          src="./stickers/appliances.jpg"
          alt="吃灰小家电贴纸"
          style={{
            WebkitMaskImage: 'radial-gradient(ellipse 76% 76% at 50% 50%, #000 68%, transparent 100%)',
            maskImage: 'radial-gradient(ellipse 76% 76% at 50% 50%, #000 68%, transparent 100%)',
          }}
          className={`${compact ? 'w-36 h-36' : 'w-56 h-56'} object-contain mix-blend-multiply drop-shadow-[0_16px_24px_rgba(48,54,140,0.18)] transition-transform duration-300 hover:-translate-y-1`}
        />
      </div>
    );
  }

  if (card.stickerType === 'camera') {
    return (
      <div className="relative flex items-center justify-center animate-sticker-float">
        <img
          src="./stickers/camera.jpg"
          alt="复古微单贴纸"
          style={{
            WebkitMaskImage: 'radial-gradient(ellipse 78% 78% at 50% 50%, #000 70%, transparent 100%)',
            maskImage: 'radial-gradient(ellipse 78% 78% at 50% 50%, #000 70%, transparent 100%)',
          }}
          className={`${compact ? 'w-36 h-36' : 'w-52 h-52'} object-contain mix-blend-multiply drop-shadow-[0_16px_24px_rgba(40,108,78,0.18)] transition-transform duration-300 hover:-translate-y-1`}
        />
      </div>
    );
  }

  if (card.stickerType === 'headphones') {
    return (
      <div className={`relative flex items-center justify-center ${sizeClass} animate-sticker-float`}>
        <svg
          viewBox="0 0 220 220"
          className="w-full h-full sticker-cutout -rotate-3 transition-transform duration-300 hover:rotate-0 hover:-translate-y-1"
          fill="none"
        >
          <defs>
            <linearGradient id="hpBand" x1="40" y1="30" x2="180" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5F3EE" />
              <stop offset="50%" stopColor="#D7DCE6" />
              <stop offset="100%" stopColor="#B8C0D0" />
            </linearGradient>
            <linearGradient id="hpCup" x1="45" y1="100" x2="90" y2="175" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#E6E9F0" />
              <stop offset="100%" stopColor="#C4CBD9" />
            </linearGradient>
            <linearGradient id="hpCushion" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8F5EE" />
              <stop offset="100%" stopColor="#E4DEC9" />
            </linearGradient>
          </defs>
          {/* Headband outer arch */}
          <path
            d="M48 122 C48 56 172 56 172 122"
            stroke="url(#hpBand)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M54 118 C54 65 166 65 166 118"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Left metal arm */}
          <rect x="44" y="108" width="8" height="28" rx="4" fill="#9AA3B5" />
          {/* Right metal arm */}
          <rect x="168" y="108" width="8" height="28" rx="4" fill="#9AA3B5" />
          {/* Left Earcup */}
          <rect x="34" y="118" width="38" height="64" rx="19" fill="url(#hpCup)" stroke="#B5BDCC" strokeWidth="1.5" />
          <rect x="64" y="122" width="16" height="56" rx="8" fill="url(#hpCushion)" />
          <circle cx="52" cy="140" r="3" fill="#8C95A8" />
          {/* Right Earcup */}
          <rect x="148" y="118" width="38" height="64" rx="19" fill="url(#hpCup)" stroke="#B5BDCC" strokeWidth="1.5" />
          <rect x="140" y="122" width="16" height="56" rx="8" fill="url(#hpCushion)" />
          <circle cx="168" cy="140" r="3" fill="#8C95A8" />
        </svg>
        {card.price && !compact && (
          <span className="absolute bottom-2 right-2 bg-[#111318] text-white text-[12px] font-semibold px-3 py-1 rounded-full tabular-nums shadow-md">
            ¥{card.price.toLocaleString()}
          </span>
        )}
      </div>
    );
  }

  if (card.stickerType === 'brush') {
    return (
      <div className="relative flex items-center justify-center w-full py-2">
        {/* Thermal Receipt */}
        <div className="receipt-zig bg-white w-[238px] px-4 py-4 shadow-[0_14px_30px_rgba(17,19,24,0.10)] -rotate-2 transition-transform duration-300 hover:rotate-0">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#646A78] tabular-nums pb-2 border-b border-dashed border-[#E2E5EC]">
            <span>{card.receiptDate || '2023.06.18'}</span>
            <span className="tracking-wider">PAID</span>
          </div>
          <div className="py-2.5">
            <div className="text-[14px] font-semibold text-[#111318] leading-snug">{card.title}</div>
            <div className="text-[12px] text-[#646A78] mt-1">{card.receiptActualUse || '实际用途：刷小白鞋'}</div>
          </div>
          <div className="flex items-baseline justify-between pt-2 border-t border-dashed border-[#E2E5EC]">
            <span className="text-[11px] font-semibold tracking-wider text-[#646A78]">TOTAL</span>
            <span className="text-[16px] font-semibold text-[#111318] tabular-nums">
              ¥{(card.price || 1200).toLocaleString()}.00
            </span>
          </div>
          {/* Barcode */}
          <div className="mt-2.5 h-6 w-full flex items-stretch justify-between gap-[1.5px] opacity-80">
            {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2].map((w, i) => (
              <div key={i} className="bg-[#111318]" style={{ flex: w }} />
            ))}
          </div>
          {/* Stamp */}
          <div className="absolute top-12 right-3 border-[1.5px] border-[#D94E3B] text-[#D94E3B] text-[11px] font-semibold px-2 py-0.5 rounded rotate-[-12deg] bg-white/90">
            {card.receiptStamp || '刷鞋神器'}
          </div>
        </div>

        {/* Mini Facial Brush Die-Cut Sticker overlapping corner */}
        {!compact && (
          <svg
            viewBox="0 0 90 90"
            className="w-20 h-20 absolute -right-1 -bottom-3 sticker-cutout rotate-12"
            fill="none"
          >
            <defs>
              <linearGradient id="brushGrad" x1="15" y1="15" x2="75" y2="75" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF9E8A" />
                <stop offset="100%" stopColor="#E96A58" />
              </linearGradient>
            </defs>
            <ellipse cx="45" cy="46" rx="28" ry="30" fill="url(#brushGrad)" />
            <path d="M22 44 C26 24 64 24 68 44" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
            {[30, 38, 46, 54, 60].map((x) =>
              [30, 37, 44].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#FFFFFF" fillOpacity="0.55" />)
            )}
            <circle cx="45" cy="60" r="4.5" fill="#FFFFFF" fillOpacity="0.85" />
          </svg>
        )}
      </div>
    );
  }

  // Party Bomb Sticker
  return (
    <div className="relative flex items-center justify-center w-44 h-44">
      <svg viewBox="0 0 180 180" className="w-full h-full -rotate-6 transition-transform duration-300 hover:rotate-0" fill="none">
        <defs>
          <radialGradient id="bombBody" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#3B4254" />
            <stop offset="100%" stopColor="#161922" />
          </radialGradient>
        </defs>
        <circle cx="86" cy="100" r="52" fill="url(#bombBody)" stroke="#FFFFFF" strokeWidth="7" />
        <rect x="74" y="38" width="24" height="14" rx="5" fill="#2A2F3D" stroke="#FFFFFF" strokeWidth="5" />
        <path d="M86 38 C86 22 114 18 124 30" stroke="#F59E3F" strokeWidth="6" strokeLinecap="round" />
        <circle cx="128" cy="34" r="9" fill="#F59E3F" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="68" cy="84" r="10" fill="#FFFFFF" fillOpacity="0.16" />
        <text x="86" y="107" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700" fontFamily="Plus Jakarta Sans">
          SAVE
        </text>
      </svg>
    </div>
  );
};
