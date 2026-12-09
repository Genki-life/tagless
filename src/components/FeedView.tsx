import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Scissors,
  ArrowUpRight,
  Share2,
  Bookmark,
  Camera,
} from 'lucide-react';
import { FeedCard, FeedFilter, RarityResult } from '../types';
import { getCardWaveTheme } from '../utils/cardTheme';
import { StickerArt } from './StickerArt';

interface FeedViewProps {
  cards: FeedCard[];
  filter: FeedFilter;
  onFilterChange: (f: FeedFilter) => void;
  activeIndex: number;
  onIndexChange: (idx: number) => void;
  diveResult: RarityResult | null;
  onOpenDiveDrawer: () => void;
  onOpenScorecard: () => void;
  onOpenDiveMatches: () => void;
  onOpenDetail: (card: FeedCard) => void;
  onVote: (cardId: string, vote: 'buy' | 'skip') => void;
  onResonateReceipt: (cardId: string) => void;
  onOpenGroup: (groupId?: string) => void;
  onOpenParty: () => void;
  onCallEmergency: (card: FeedCard) => void;
  onQuickChatAuthor: (card: FeedCard) => void;
}

const TABS: { key: FeedFilter; label: string }[] = [
  { key: 'all', label: '推荐' },
  { key: 'wish', label: '心愿单' },
  { key: 'pk', label: '选哪个' },
  { key: 'receipt', label: '旧账单' },
];

function getShortPillLabel(card: FeedCard): string {
  switch (card.type) {
    case 'dive':
      return '每日深潜';
    case 'wish':
      return '心愿单';
    case 'pk':
      return '选哪个';
    case 'receipt':
      return '旧账单';
    case 'party':
    default:
      return '炸弹房';
  }
}

export const FeedView: React.FC<FeedViewProps> = ({
  cards,
  filter,
  onFilterChange,
  activeIndex,
  onIndexChange,
  diveResult,
  onOpenDiveDrawer,
  onOpenScorecard,
  onOpenDiveMatches,
  onOpenDetail,
  onVote,
  onResonateReceipt,
  onOpenParty,
  onQuickChatAuthor,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [animatingAction, setAnimatingAction] = useState<{ cardId: string; kind: 'tear' | 'stamp'; key: number } | null>(
    null
  );

  const triggerVote = (cardId: string, vote: 'buy' | 'skip') => {
    setAnimatingAction({ cardId, kind: vote === 'buy' ? 'stamp' : 'tear', key: Date.now() });
    onVote(cardId, vote);
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const targetTop = activeIndex * el.clientHeight;
    if (Math.abs(el.scrollTop - targetTop) > 12) {
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [activeIndex, cards.length, filter]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < cards.length) {
      onIndexChange(idx);
    }
  };

  const showRecallPill = filter === 'all' && activeIndex > 0 && !diveResult;

  if (cards.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#F5F5F7] text-[#0D0E12]">
        <p className="text-[14px] text-[#646A78]">暂无内容</p>
        <button
          onClick={() => onFilterChange('all')}
          className="mt-3 px-4 py-2 rounded-full bg-[#0D0E12] text-white text-[13px] font-semibold"
        >
          看全部
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden select-none bg-[#F5F5F7]">
      {/* Top Floating Lumo Category Pills — Zero overflow clipping so shadows breathe cleanly */}
      <div className="absolute top-[40px] sm:top-[44px] left-0 right-0 z-30 px-4 flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          {TABS.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  onFilterChange(t.key);
                  onIndexChange(0);
                }}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-display font-semibold transition-all active:scale-95 ${
                  active
                    ? 'bg-[#0D0E12] text-white shadow-[0_4px_12px_rgba(13,14,18,0.14)]'
                    : 'bg-white text-[#0D0E12]/80 shadow-[0_2px_8px_rgba(17,19,24,0.04)] hover:text-[#0D0E12]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {showRecallPill && (
          <button
            onClick={() => onIndexChange(0)}
            aria-label="回到今日深潜"
            className="shrink-0 w-8 h-8 rounded-full bg-white text-[#5358D6] shadow-[0_2px_8px_rgba(17,19,24,0.05)] flex items-center justify-center active:scale-95 transition-transform"
          >
            <Compass className="w-4 h-4" strokeWidth={2.2} />
          </button>
        )}
      </div>

      {/* Full-Screen Vertical Snap Feed */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar scroll-smooth"
      >
        {cards.map((card, idx) => {
          const theme = getCardWaveTheme(card);
          const totalVotes = card.buyVotes + card.skipVotes;
          const buyPct = totalVotes > 0 ? Math.round((card.buyVotes / totalVotes) * 100) : 50;
          const skipPct = 100 - buyPct;
          const hasNext = idx < cards.length - 1;

          const handlePrimaryAction = () => {
            if (card.type === 'dive') {
              if (diveResult) onOpenScorecard();
              else onOpenDiveDrawer();
            } else if (card.type === 'party') {
              onOpenParty();
            } else {
              onOpenDetail(card);
            }
          };

          const coreAnchorText =
            card.type === 'dive'
              ? '14,208人已下潜'
              : card.type === 'pk' && card.optionA && card.optionB
              ? `¥${card.optionA.price.toLocaleString()} vs ¥${card.optionB.price.toLocaleString()} · ${Math.max(12, totalVotes)}人PK`
              : card.type === 'receipt'
              ? `¥${(card.price || 1200).toLocaleString()} · ${card.resonateCount || 412}人踩坑`
              : card.type === 'party'
              ? '4位房号 · 30秒接龙'
              : `¥${(card.price || 0).toLocaleString()} · ${Math.max(12, totalVotes)}人审批中`;

          return (
            <section
              key={card.id}
              className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[86px] px-4 overflow-hidden bg-[#F5F5F7]"
            >
              {/* Minimalist Lumo Botanical Studio Card */}
              <div
                style={{ background: theme.skyRadial }}
                className={`relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(17,19,24,0.08)] flex flex-col justify-between overflow-hidden transition-transform ${
                  animatingAction?.cardId === card.id && animatingAction.kind === 'tear' ? 'animate-tear-rip' : ''
                }`}
              >
                {/* Fully-Visible Colored Gradient Watermark Typography (Zero Left/Right Clipping!) */}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage: theme.watermarkGradient,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                    fontSize: theme.watermarkSize,
                  }}
                  className="pointer-events-none absolute inset-x-0 px-3 top-[13%] z-[5] text-center font-display font-extrabold tracking-[-0.035em] leading-none select-none whitespace-nowrap"
                >
                  {theme.watermark}
                </div>

                {/* Minimal Top Row: ONLY 1 Left Category Pill + 1 Right Icon */}
                <div className="relative z-20 px-4 pt-4 flex items-center justify-between">
                  <span className="lumo-glass-pill px-3.5 py-1.5 rounded-full font-display text-[12px] font-bold text-[#0D0E12]">
                    {getShortPillLabel(card)}
                  </span>

                  <button
                    onClick={() => onQuickChatAuthor(card)}
                    aria-label="分享或联系"
                    className="lumo-glass-pill w-9 h-9 rounded-full text-[#0D0E12] flex items-center justify-center active:scale-95 transition-transform"
                  >
                    {card.type === 'wish' || card.type === 'pk' ? (
                      <Bookmark className="w-4 h-4" strokeWidth={2} />
                    ) : (
                      <Share2 className="w-4 h-4" strokeWidth={2} />
                    )}
                  </button>
                </div>

                {/* 「准」字朱砂印章覆盖层 */}
                {card.type === 'wish' && card.userVote === 'buy' && (
                  <div
                    key={`stamp-${animatingAction?.cardId === card.id ? animatingAction.key : 'static'}`}
                    className="pointer-events-none absolute top-16 right-5 z-30 animate-stamp-slam"
                  >
                    <div className="w-[82px] h-[82px] rounded-full border-[3.5px] border-[#E83A3A] bg-white/82 backdrop-blur-xs flex items-center justify-center shadow-[0_8px_20px_rgba(232,58,58,0.24)]">
                      <div className="w-[68px] h-[68px] rounded-full border-[1.2px] border-dashed border-[#E83A3A]/90 flex flex-col items-center justify-center">
                        <span className="text-[30px] font-bold leading-none text-[#E83A3A] tracking-tighter">准</span>
                        <span className="text-[8px] font-bold tracking-[0.18em] text-[#E83A3A]/90 mt-0.5">APPROVED</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 「拆」撕签裂痕与飞散纸片动效 */}
                {card.type === 'wish' && card.userVote === 'skip' && (
                  <>
                    <svg
                      key={`tear-${animatingAction?.cardId === card.id ? animatingAction.key : 'static'}`}
                      viewBox="0 0 320 360"
                      className="pointer-events-none absolute inset-0 w-full h-full z-20"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M -10 120 L 38 136 L 68 118 L 108 148 L 146 126 L 184 162 L 222 142 L 266 174 L 330 156"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.95"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="animate-tear-slash"
                      />
                      <path
                        d="M -10 124 L 38 140 L 68 122 L 108 152 L 146 130 L 184 166 L 222 146 L 266 178 L 330 160"
                        fill="none"
                        stroke="#111318"
                        strokeOpacity="0.22"
                        strokeWidth="2.2"
                        className="animate-tear-slash"
                      />
                    </svg>

                    {animatingAction?.cardId === card.id && animatingAction.kind === 'tear' && (
                      <div key={`shards-${animatingAction.key}`} className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                        <div className="absolute top-[34%] left-[26%] w-10 h-6 bg-white rounded-xs shadow-sm animate-shard-left" />
                        <div
                          style={{ backgroundColor: theme.waveBack }}
                          className="absolute top-[40%] right-[24%] w-9 h-5 rounded-xs shadow-sm animate-shard-right"
                        />
                      </div>
                    )}

                    <div className="pointer-events-none absolute top-16 right-5 z-30 rotate-[10deg]">
                      <div className="px-3 py-1.5 rounded-[10px] border-[2px] border-dashed border-white bg-[#0D0E12]/85 text-white flex items-center gap-1 shadow-md">
                        <Scissors className="w-3.5 h-3.5 text-[#FFD21E]" strokeWidth={2.2} />
                        <span className="text-[12px] font-bold tracking-wider">已拆签</span>
                      </div>
                    </div>
                  </>
                )}

                {/* Generous Center Visual Stage (PK uses Clean Side-by-Side Comparison with Floating Price Tags!) */}
                <div
                  onClick={handlePrimaryAction}
                  className="relative z-[12] flex-1 flex flex-col items-center justify-center px-3 cursor-pointer -mt-1 -mb-8"
                >
                  {card.type === 'dive' && diveResult ? (
                    <div className="text-center space-y-2 lumo-glass-pill rounded-[24px] px-7 py-5 -translate-y-4">
                      <span
                        style={{ background: theme.liquidGradient }}
                        className="inline-block px-3 py-1 rounded-full text-white text-[12px] font-display font-bold tabular-nums"
                      >
                        {diveResult.percentileText} · {diveResult.rankTitle}
                      </span>
                      <div className="font-display text-[44px] font-black tracking-[-0.03em] text-[#0D0E12] tabular-nums leading-none">
                        {diveResult.depthMeters.toLocaleString()}m
                      </div>
                    </div>
                  ) : card.type === 'pk' && card.optionA && card.optionB ? (
                    <div className="w-full grid grid-cols-2 gap-3 items-center relative translate-y-2">
                      {/* Left Visual A: Fuji Camera Cutout + Floor Contact Shadow + Floating Price Badge */}
                      <div className="relative flex flex-col items-center justify-center py-4">
                        <img
                          src="./stickers/camera.png"
                          alt={card.optionA.name}
                          className="w-[162px] h-[140px] object-contain -rotate-3 animate-sticker-float"
                        />
                        <div
                          aria-hidden="true"
                          style={{
                            background: 'radial-gradient(ellipse at center, rgba(17,19,24,0.22) 0%, rgba(17,19,24,0) 72%)',
                          }}
                          className="w-[110px] h-[14px] rounded-full blur-[4px] mt-1 pointer-events-none"
                        />
                        <span className="lumo-glass-pill absolute top-0 left-1 px-2.5 py-1 rounded-full font-display text-[12px] font-extrabold text-[#0D0E12] tabular-nums">
                          A · ¥{card.optionA.price.toLocaleString()}
                        </span>
                      </div>

                      {/* Center Crisp Floating VS Circle */}
                      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0D0E12] text-white font-display text-[11px] font-black flex items-center justify-center shadow-lg ring-2 ring-white">
                        VS
                      </div>

                      {/* Right Visual B: Clean Rental Kit Cutout + Floating Corner Price Badge */}
                      <div className="relative flex flex-col items-center justify-center py-4">
                        <div className="w-[132px] h-[132px] rounded-[28px] bg-white/80 backdrop-blur-md shadow-[0_16px_28px_rgba(24,78,56,0.14)] flex flex-col items-center justify-center gap-2 rotate-3 animate-sticker-float">
                          <div className="w-14 h-14 rounded-full bg-[#DCF3E6] text-[#3A8B64] flex items-center justify-center">
                            <Camera className="w-7 h-7" strokeWidth={2} />
                          </div>
                          <span className="font-display text-[13px] font-extrabold text-[#0D0E12]">先租周末</span>
                        </div>
                        <span className="lumo-glass-pill absolute top-0 right-1 px-2.5 py-1 rounded-full font-display text-[12px] font-extrabold text-[#0D0E12] tabular-nums">
                          B · ¥{card.optionB.price.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="translate-y-3">
                      <StickerArt card={card} compact={false} />
                    </div>
                  )}
                </div>

                {/* Compressed Bottom Wave Block (~28% shorter, STRICTLY 2 lines + white action circle!) */}
                <div className="relative z-[18] shrink-0">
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
                        fill={theme.waveBack}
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

                  <div
                    style={{ background: theme.liquidGradient }}
                    className="relative px-5 pt-3.5 pb-4 text-white space-y-2.5"
                  >
                    {/* Hollow bubble rings */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                      <span className="absolute top-2.5 right-[76px] w-2 h-2 rounded-full border border-white/65 animate-bubble-rise" />
                      <span className="absolute bottom-3.5 right-[94px] w-1 h-1 rounded-full bg-white/70" />
                    </div>

                    {/* STRICTLY 2-Line Editorial Caption + Pure-White Action Circle */}
                    <div className="relative flex items-center justify-between gap-3">
                      <div onClick={handlePrimaryAction} className="min-w-0 flex-1 cursor-pointer">
                        <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] leading-tight text-white truncate">
                          {card.title}
                        </h2>
                        <div className="mt-1.5 font-display text-[15px] font-bold tracking-[-0.01em] tabular-nums text-white/92 truncate">
                          {coreAnchorText}
                        </div>
                      </div>

                      <button
                        onClick={handlePrimaryAction}
                        aria-label="进入详情"
                        style={{ color: theme.waveFront }}
                        className="shrink-0 w-11 h-11 rounded-full bg-white shadow-[0_10px_24px_rgba(17,19,24,0.16)] flex items-center justify-center active:scale-92 transition-transform"
                      >
                        <ArrowUpRight className="w-5 h-5" strokeWidth={2.4} />
                      </button>
                    </div>

                    {/* Live vote consensus bar ONLY after user votes */}
                    {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
                      <div className="space-y-1">
                        <div className="flex justify-between font-display text-[11px] font-bold tabular-nums text-white">
                          <span>
                            {card.type === 'pk' ? '选 A' : '准'} {buyPct}%
                          </span>
                          <span className="text-white/80">
                            {card.type === 'pk' ? '选 B' : '拆'} {skipPct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                          <div
                            className="h-full bg-white rounded-full transition-all duration-500"
                            style={{ width: `${buyPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Two Standalone Action Buttons BELOW Card (Strictly 2-4 char labels!) */}
              <div className="relative z-10 grid grid-cols-2 gap-3 pt-3.5">
                {card.type === 'dive' && (
                  <>
                    <button
                      onClick={() => hasNext && onIndexChange(idx + 1)}
                      className="lumo-glass-pill h-12 rounded-[18px] text-[#0D0E12]/85 font-display text-[15px] font-bold active:scale-[0.97] transition-transform"
                    >
                      跳过
                    </button>
                    <button
                      onClick={() => (diveResult ? onOpenDiveMatches() : onOpenDiveDrawer())}
                      className="h-12 rounded-[18px] bg-[#0D0E12] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(13,14,18,0.16)] active:scale-[0.97] transition-transform"
                    >
                      {diveResult ? '看战绩' : '去下潜'}
                    </button>
                  </>
                )}

                {(card.type === 'wish' || card.type === 'pk') && (
                  <>
                    <button
                      onClick={() => triggerVote(card.id, 'skip')}
                      className={`h-12 rounded-[18px] font-display text-[16px] font-bold active:scale-[0.96] transition-all ${
                        card.userVote === 'skip'
                          ? 'bg-[#0D0E12] text-white shadow-[0_10px_22px_rgba(13,14,18,0.18)]'
                          : 'lumo-glass-pill text-[#0D0E12]'
                      }`}
                    >
                      {card.type === 'pk' ? '选 B' : '拆'}
                    </button>
                    <button
                      onClick={() => triggerVote(card.id, 'buy')}
                      style={
                        card.userVote === 'buy'
                          ? { background: theme.liquidGradient, color: '#FFFFFF' }
                          : undefined
                      }
                      className={`h-12 rounded-[18px] font-display text-[16px] font-bold active:scale-[0.96] transition-all ${
                        card.userVote === 'buy'
                          ? 'shadow-[0_10px_24px_rgba(17,19,24,0.18)]'
                          : 'bg-[#0D0E12] text-white shadow-[0_10px_22px_rgba(13,14,18,0.16)]'
                      }`}
                    >
                      {card.type === 'pk' ? '选 A' : '准'}
                    </button>
                  </>
                )}

                {card.type === 'receipt' && (
                  <>
                    <button
                      onClick={() => hasNext && onIndexChange(idx + 1)}
                      className="lumo-glass-pill h-12 rounded-[18px] text-[#0D0E12]/85 font-display text-[15px] font-bold active:scale-[0.97]"
                    >
                      下一条
                    </button>
                    <button
                      onClick={() => onResonateReceipt(card.id)}
                      className="h-12 rounded-[18px] bg-[#0D0E12] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(13,14,18,0.16)] active:scale-[0.97]"
                    >
                      同款踩坑
                    </button>
                  </>
                )}

                {card.type === 'party' && (
                  <>
                    <button
                      onClick={() => onIndexChange(0)}
                      className="lumo-glass-pill h-12 rounded-[18px] text-[#0D0E12]/85 font-display text-[15px] font-bold active:scale-[0.97]"
                    >
                      回顶部
                    </button>
                    <button
                      onClick={onOpenParty}
                      className="h-12 rounded-[18px] bg-[#0D0E12] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(13,14,18,0.16)] active:scale-[0.97]"
                    >
                      开房
                    </button>
                  </>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
