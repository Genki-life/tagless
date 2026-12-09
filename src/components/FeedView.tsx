import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronsUp,
  Compass,
  Users,
  MessageCircle,
  Stethoscope,
  Scissors,
  ArrowUpRight,
  Share2,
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
  onOpenGroup,
  onOpenParty,
  onCallEmergency,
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
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#F5F5F7] text-[#111318]">
        <p className="text-[14px] text-[#646A78]">暂无内容</p>
        <button
          onClick={() => onFilterChange('all')}
          className="mt-3 px-4 py-2 rounded-full bg-[#0D0E12] text-white text-[13px] font-semibold"
        >
          查看全部
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden select-none bg-[#F5F5F7]">
      {/* Top Floating Lumo Category Pills (Jet-black active + Frosted-Glass inactive) */}
      <div className="absolute top-[40px] sm:top-[44px] left-0 right-0 z-30 px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {TABS.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  onFilterChange(t.key);
                  onIndexChange(0);
                }}
                className={`shrink-0 px-4 py-1.5 rounded-full text-[13px] font-display font-semibold transition-all active:scale-95 ${
                  active
                    ? 'bg-[#0D0E12] text-white shadow-[0_6px_18px_rgba(13,14,18,0.18)]'
                    : 'lumo-glass-pill text-[#111318]/85 hover:text-[#111318]'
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
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full lumo-glass-pill text-[#4B50C9] text-[11px] font-semibold active:scale-95"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>待下潜</span>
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

          return (
            <section
              key={card.id}
              className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[84px] px-4 overflow-hidden bg-[#F5F5F7]"
            >
              {/* Lumo Botanical Studio Card */}
              <div
                style={{ background: theme.skyRadial }}
                className={`relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(17,19,24,0.08)] flex flex-col justify-between overflow-hidden transition-transform ${
                  animatingAction?.cardId === card.id && animatingAction.kind === 'tear' ? 'animate-tear-rip' : ''
                }`}
              >
                {/* Giant Edge-to-Edge Gradient-Faded Watermark Typography (Behind Product!) */}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage: theme.watermarkGradient,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                  className="pointer-events-none absolute inset-x-[-14px] top-[15%] z-[5] text-center font-watermark text-[98px] font-extrabold tracking-[-0.04em] leading-none select-none overflow-hidden whitespace-nowrap"
                >
                  {theme.watermark}
                </div>

                {/* Top Meta Row inside Card (Frosted White Pill + Frosted Glass Circular Chips) */}
                <div className="relative z-20 px-4 pt-4 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onQuickChatAuthor(card)}
                    className="lumo-glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-display font-bold tracking-[0.1em] uppercase text-[#111318] active:scale-95 transition-transform"
                  >
                    <span>{theme.badgeTag}</span>
                    <span className="opacity-35">·</span>
                    <span className="normal-case tracking-normal font-semibold text-[#111318]/75">@{card.author}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {card.price && card.price >= 500 && card.type !== 'receipt' && (
                      <button
                        onClick={() => onCallEmergency(card)}
                        aria-label="买手急诊"
                        className="lumo-glass-pill h-9 px-2.5 rounded-full text-[#111318] inline-flex items-center gap-1 text-[11px] font-semibold active:scale-95 transition-transform"
                      >
                        <Stethoscope className="w-3.5 h-3.5" style={{ color: theme.waveFront }} />
                        <span>急诊</span>
                      </button>
                    )}
                    {(card.type === 'wish' || card.type === 'pk') && (
                      <button
                        onClick={() => onOpenGroup(card.groupId)}
                        aria-label="进入审批群"
                        className="lumo-glass-pill w-9 h-9 rounded-full text-[#111318] flex items-center justify-center active:scale-95 transition-transform"
                      >
                        <Users className="w-4 h-4" strokeWidth={1.9} />
                      </button>
                    )}
                    {card.type !== 'party' && (
                      <button
                        onClick={() => onOpenDetail(card)}
                        aria-label="查看详情"
                        className="lumo-glass-pill w-9 h-9 rounded-full text-[#111318] flex items-center justify-center active:scale-95 transition-transform"
                      >
                        <MessageCircle className="w-4 h-4" strokeWidth={1.9} />
                      </button>
                    )}
                  </div>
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
                      <div className="px-3 py-1.5 rounded-[10px] border-[2px] border-dashed border-white bg-[#111318]/85 text-white flex items-center gap-1 shadow-md">
                        <Scissors className="w-3.5 h-3.5 text-[#FFD21E]" strokeWidth={2.2} />
                        <span className="text-[12px] font-bold tracking-wider">已拆签</span>
                      </div>
                    </div>
                  </>
                )}

                {/* Center Enlarged Cutout Subject Stage (Sandwiched between Back Wave & Crisp Horizontal Liquid Horizon!) */}
                <div
                  onClick={handlePrimaryAction}
                  className="relative z-[12] flex-1 flex flex-col items-center justify-center px-2 cursor-pointer -mt-1 -mb-10"
                >
                  {card.type === 'dive' && diveResult ? (
                    <div className="text-center space-y-2 lumo-glass-pill rounded-[24px] px-6 py-4 -translate-y-4">
                      <span
                        style={{ background: theme.liquidGradient }}
                        className="inline-block px-3 py-1 rounded-full text-white text-[11px] font-display font-bold tabular-nums"
                      >
                        {diveResult.percentileText} · {diveResult.rankTitle}
                      </span>
                      <div className="font-display text-[40px] font-black tracking-[-0.03em] text-[#111318] tabular-nums leading-none">
                        {diveResult.depthMeters.toLocaleString()}m
                      </div>
                      <p className="text-[12px] text-[#4C5262] leading-[1.45] max-w-[220px] mx-auto">
                        {diveResult.quip}
                      </p>
                    </div>
                  ) : (
                    <div className="translate-y-4">
                      <StickerArt card={card} compact={false} />
                    </div>
                  )}
                </div>

                {/* Exact Lumo Wave Transition + Crisp Horizontal Gradient Liquid Block */}
                <div className="relative z-[18] shrink-0">
                  {/* Low-Amplitude Silky Asymmetrical Back Wave + 1.4px Translucent White Hairline Wave */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-[42px] left-[-6%] w-[112%] h-[44px] overflow-hidden"
                  >
                    {/* Soft pastel swell (exact gentle valley on left, graceful hill on right!) */}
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
                    {/* Delicate translucent white hairline shimmer wave */}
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

                  {/* Crisp Horizontal Liquid Block with Multi-Stop Diagonal Gradient & Effervescent Bubbles */}
                  <div
                    style={{ background: theme.liquidGradient }}
                    className="relative px-5 pt-4 pb-5 text-white space-y-3"
                  >
                    {/* Authentic Lumo hollow white bubble rings & pin-point sparkles */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                      <span className="absolute top-3 right-[76px] w-2 h-2 rounded-full border border-white/65 animate-bubble-rise" />
                      <span className="absolute top-9 right-[98px] w-1 h-1 rounded-full bg-white/70" />
                      <span className="absolute top-2 right-[122px] w-1 h-1 rounded-full bg-white/55" />
                      <span className="absolute bottom-5 right-[88px] w-1.5 h-1.5 rounded-full border border-white/45 animate-bubble-rise" />
                    </div>

                    {/* Main Editorial Caption Row + Iconic White Circular Action Button */}
                    <div className="relative flex items-center justify-between gap-3">
                      <div onClick={handlePrimaryAction} className="min-w-0 flex-1 cursor-pointer">
                        <h2 className="font-display text-[21px] font-extrabold tracking-[-0.02em] leading-tight text-white truncate">
                          {card.title}
                        </h2>
                        <p className="text-[12px] font-normal text-white/85 leading-[1.45] line-clamp-1 mt-1">
                          {card.subtitle}
                        </p>
                        <div className="mt-2 flex items-center gap-2 font-display text-[17px] font-extrabold tracking-[-0.01em] tabular-nums text-white">
                          <span>
                            {card.price
                              ? `¥${card.price.toLocaleString()}`
                              : card.type === 'dive'
                              ? '每日 1 次下潜'
                              : '4 位房号开局'}
                          </span>
                          <span className="text-[12px] font-semibold text-white/75">
                            · {card.type === 'dive' ? '14,208 人参与' : `${card.comments.length} 条判官理由`}
                          </span>
                        </div>
                      </div>

                      {/* Iconic Lumo Pure-White Elevated Circular Action Button */}
                      <button
                        onClick={handlePrimaryAction}
                        aria-label="进入详情"
                        style={{ color: theme.waveFront }}
                        className="shrink-0 w-12 h-12 rounded-full bg-white shadow-[0_10px_24px_rgba(17,19,24,0.16)] flex items-center justify-center active:scale-92 transition-transform"
                      >
                        {card.type === 'dive' && diveResult ? (
                          <Share2 className="w-5 h-5" strokeWidth={2.2} />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" strokeWidth={2.4} />
                        )}
                      </button>
                    </div>

                    {/* PK compact A/B frosted chips nestled cleanly inside liquid */}
                    {card.type === 'pk' && card.optionA && card.optionB && (
                      <div className="grid grid-cols-2 gap-2 pt-0.5">
                        <div className="rounded-[14px] bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1.5 text-left">
                          <div className="font-display text-[11px] font-bold text-white tabular-nums">
                            A · ¥{card.optionA.price.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-white/85 truncate mt-0.5">{card.optionA.name}</div>
                        </div>
                        <div className="rounded-[14px] bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1.5 text-left">
                          <div className="font-display text-[11px] font-bold text-white/90 tabular-nums">
                            B · ¥{card.optionB.price.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-white/85 truncate mt-0.5">{card.optionB.name}</div>
                        </div>
                      </div>
                    )}

                    {/* Live vote consensus bar after voting */}
                    {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
                      <div className="space-y-1 pt-0.5">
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

              {/* Two Standalone Equal-Width Buttons BELOW the Card (Frosted Glass Secondary + Obsidian/Gradient Primary) */}
              <div className="relative z-10 grid grid-cols-2 gap-3 pt-3">
                {card.type === 'dive' && (
                  <>
                    <button
                      onClick={() => hasNext && onIndexChange(idx + 1)}
                      className="lumo-glass-pill h-12 rounded-[18px] text-[#111318]/85 font-display text-[14px] font-semibold active:scale-[0.97] transition-transform"
                    >
                      跳过本题
                    </button>
                    <button
                      onClick={() => (diveResult ? onOpenDiveMatches() : onOpenDiveDrawer())}
                      className="h-12 rounded-[18px] bg-[#0D0E12] text-white font-display text-[14px] font-semibold shadow-[0_10px_22px_rgba(13,14,18,0.16)] active:scale-[0.97] transition-transform"
                    >
                      {diveResult ? '看撞脑洞的人' : '开始今日下潜'}
                    </button>
                  </>
                )}

                {(card.type === 'wish' || card.type === 'pk') && (
                  <>
                    <button
                      onClick={() => triggerVote(card.id, 'skip')}
                      className={`h-12 rounded-[18px] font-display text-[15px] font-bold active:scale-[0.96] transition-all ${
                        card.userVote === 'skip'
                          ? 'bg-[#0D0E12] text-white shadow-[0_10px_22px_rgba(13,14,18,0.18)]'
                          : 'lumo-glass-pill text-[#111318]'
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
                      className={`h-12 rounded-[18px] font-display text-[15px] font-bold active:scale-[0.96] transition-all ${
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
                      className="lumo-glass-pill h-12 rounded-[18px] text-[#111318]/85 font-display text-[14px] font-semibold active:scale-[0.97]"
                    >
                      下一条
                    </button>
                    <button
                      onClick={() => onResonateReceipt(card.id)}
                      className="h-12 rounded-[18px] bg-[#0D0E12] text-white font-display text-[14px] font-semibold shadow-[0_10px_22px_rgba(13,14,18,0.16)] active:scale-[0.97] tabular-nums"
                    >
                      我也买过 {card.resonateCount || 412}
                    </button>
                  </>
                )}

                {card.type === 'party' && (
                  <>
                    <button
                      onClick={() => onIndexChange(0)}
                      className="lumo-glass-pill h-12 rounded-[18px] text-[#111318]/85 font-display text-[14px] font-semibold active:scale-[0.97]"
                    >
                      回到顶部
                    </button>
                    <button
                      onClick={onOpenParty}
                      className="h-12 rounded-[18px] bg-[#0D0E12] text-white font-display text-[14px] font-semibold shadow-[0_10px_22px_rgba(13,14,18,0.16)] active:scale-[0.97]"
                    >
                      邀请群友
                    </button>
                  </>
                )}
              </div>

              {/* Subtle Swipe Up Hint */}
              <div className="relative z-10 flex items-center justify-center gap-1 pt-2 text-[11px] text-[#646A78]/65">
                <ChevronsUp className="w-3.5 h-3.5" />
                <span>{hasNext ? '上滑继续浏览' : '已到底部 · 下滑回看'}</span>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
