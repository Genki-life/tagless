import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronsUp,
  Compass,
  Users,
  MessageCircle,
  Stethoscope,
  Share2,
  Scissors,
  ArrowUpRight,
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
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#F6F6F9] text-[#111318]">
        <p className="text-[14px] text-[#646A78]">暂无内容</p>
        <button
          onClick={() => onFilterChange('all')}
          className="mt-3 px-4 py-2 rounded-full bg-[#111318] text-white text-[13px] font-semibold"
        >
          查看全部
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden select-none bg-[#F6F6F9]">
      {/* Top Floating Lumo Category Pills */}
      <div className="absolute top-[40px] sm:top-[44px] left-0 right-0 z-30 px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {TABS.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  onFilterChange(t.key);
                  onIndexChange(0);
                }}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all active:scale-95 ${
                  active
                    ? 'bg-[#111318] text-white shadow-[0_6px_16px_rgba(17,19,24,0.16)]'
                    : 'bg-white/95 text-[#111318]/80 shadow-[0_2px_10px_rgba(17,19,24,0.05)] hover:text-[#111318]'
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
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white text-[#5459D6] shadow-[0_4px_12px_rgba(84,89,214,0.16)] text-[11px] font-semibold active:scale-95"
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

          return (
            <section
              key={card.id}
              className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[84px] px-4 overflow-hidden bg-[#F6F6F9]"
            >
              {/* Lumo Botanical Same-Hue Layered Wave Card */}
              <div
                style={{
                  background: `linear-gradient(180deg, ${theme.skyFrom} 0%, ${theme.skyTo} 58%, ${theme.waveFront} 100%)`,
                }}
                className={`relative z-10 flex-1 rounded-[32px] shadow-[0_18px_42px_rgba(17,19,24,0.08)] flex flex-col justify-between overflow-hidden transition-transform ${
                  animatingAction?.cardId === card.id && animatingAction.kind === 'tear' ? 'animate-tear-rip' : ''
                }`}
              >
                {/* Giant Edge-to-Edge Same-Hue Watermark Display Typography (Behind Product!) */}
                <div
                  aria-hidden="true"
                  style={{ color: theme.watermarkColor }}
                  className="pointer-events-none absolute inset-x-0 top-[11%] z-[5] text-center text-[96px] font-black tracking-[-0.04em] leading-none opacity-[0.16] select-none overflow-hidden whitespace-nowrap"
                >
                  {theme.watermark}
                </div>

                {/* Back Wave Layer BEHIND the Lower Body of the Product (True Depth Sandwich!) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[-10%] w-[120%] bottom-[132px] h-[140px] z-[8] overflow-hidden"
                >
                  <svg
                    viewBox="0 0 460 140"
                    preserveAspectRatio="none"
                    className="w-full h-full animate-wave-slow"
                  >
                    <path
                      d="M0 46 C 95 4, 185 88, 285 38 C 365 2, 415 58, 460 28 L 460 140 L 0 140 Z"
                      fill={theme.waveBack}
                      fillOpacity="0.72"
                    />
                  </svg>
                </div>

                {/* Top Meta Row inside Card (Crisp White Pill + Circular Action Chips) */}
                <div className="relative z-20 px-4 pt-4 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onQuickChatAuthor(card)}
                    style={{ color: theme.pillText }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-sm shadow-[0_4px_12px_rgba(17,19,24,0.05)] text-[11px] font-bold tracking-wide active:scale-95"
                  >
                    <span>{card.category}</span>
                    <span className="opacity-40">·</span>
                    <span className="text-[#111318]/80 font-semibold">@{card.author}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {card.price && card.price >= 500 && card.type !== 'receipt' && (
                      <button
                        onClick={() => onCallEmergency(card)}
                        aria-label="买手急诊"
                        className="h-8 px-2.5 rounded-full bg-white/92 text-[#111318] shadow-[0_4px_12px_rgba(17,19,24,0.06)] inline-flex items-center gap-1 text-[11px] font-semibold active:scale-95"
                      >
                        <Stethoscope className="w-3.5 h-3.5" style={{ color: theme.waveFront }} />
                        <span>急诊</span>
                      </button>
                    )}
                    {(card.type === 'wish' || card.type === 'pk') && (
                      <button
                        onClick={() => onOpenGroup(card.groupId)}
                        aria-label="进入审批群"
                        className="w-8 h-8 rounded-full bg-white/92 text-[#111318] shadow-[0_4px_12px_rgba(17,19,24,0.06)] flex items-center justify-center active:scale-95"
                      >
                        <Users className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {card.type !== 'party' && (
                      <button
                        onClick={() => onOpenDetail(card)}
                        aria-label="查看详情"
                        className="w-8 h-8 rounded-full bg-white/92 text-[#111318] shadow-[0_4px_12px_rgba(17,19,24,0.06)] flex items-center justify-center active:scale-95"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 「准」字朱砂印章覆盖层（点击“准”时重磅盖下并保留） */}
                {card.type === 'wish' && card.userVote === 'buy' && (
                  <div
                    key={`stamp-${animatingAction?.cardId === card.id ? animatingAction.key : 'static'}`}
                    className="pointer-events-none absolute top-14 right-5 z-30 animate-stamp-slam"
                  >
                    <div className="w-[82px] h-[82px] rounded-full border-[3.5px] border-[#E83A3A] bg-white/80 backdrop-blur-[1px] flex items-center justify-center shadow-[0_8px_20px_rgba(232,58,58,0.24)]">
                      <div className="w-[68px] h-[68px] rounded-full border-[1.2px] border-dashed border-[#E83A3A]/90 flex flex-col items-center justify-center">
                        <span className="text-[30px] font-bold leading-none text-[#E83A3A] tracking-tighter">准</span>
                        <span className="text-[8px] font-bold tracking-[0.18em] text-[#E83A3A]/90 mt-0.5">APPROVED</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 「拆」撕签裂痕与飞散纸片动效（点击“拆”时触发并保留撕口痕迹） */}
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

                    <div className="pointer-events-none absolute top-14 right-5 z-30 rotate-[10deg]">
                      <div className="px-3 py-1.5 rounded-[10px] border-[2px] border-dashed border-white bg-[#111318]/85 text-white flex items-center gap-1 shadow-md">
                        <Scissors className="w-3.5 h-3.5 text-[#FFD21E]" strokeWidth={2.2} />
                        <span className="text-[12px] font-bold tracking-wider">已拆签</span>
                      </div>
                    </div>
                  </>
                )}

                {/* Center Enlarged Cutout Subject Stage (Embedded BETWEEN Back Wave & Front Wave!) */}
                <div
                  onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
                  className="relative z-[12] flex-1 flex flex-col items-center justify-center px-2 cursor-pointer -mt-2 -mb-14"
                >
                  {card.type === 'dive' && diveResult ? (
                    <div className="text-center space-y-2 bg-white/80 backdrop-blur-md rounded-[24px] px-6 py-4 shadow-[0_12px_28px_rgba(84,89,214,0.14)] -translate-y-4">
                      <span
                        style={{ backgroundColor: theme.waveFront }}
                        className="inline-block px-3 py-1 rounded-full text-white text-[11px] font-bold tabular-nums"
                      >
                        {diveResult.percentileText} · {diveResult.rankTitle}
                      </span>
                      <div className="text-[40px] font-black tracking-[-0.03em] text-[#111318] tabular-nums leading-none">
                        {diveResult.depthMeters.toLocaleString()}m
                      </div>
                      <p className="text-[12px] text-[#4C5262] leading-[1.45] max-w-[220px] mx-auto">
                        {diveResult.quip}
                      </p>
                    </div>
                  ) : (
                    <div className="translate-y-3">
                      <StickerArt card={card} compact={false} />
                    </div>
                  )}
                </div>

                {/* Front & Mid Same-Hue Ocean Waves Sweeping OVER Lower Edge of Product + White Caption */}
                <div className="relative z-[18] pt-8">
                  {/* Overlapping Mid + Front SVG Ocean Waves */}
                  <div className="pointer-events-none absolute -top-9 left-[-10%] w-[120%] h-[88px] overflow-hidden" aria-hidden="true">
                    {/* Middle mid-tone wave + crisp foam highlight */}
                    <svg
                      viewBox="0 0 460 96"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full animate-wave-mid"
                    >
                      <path
                        d="M0 44 C 95 14, 190 74, 295 36 C 370 10, 420 56, 460 36 L 460 96 L 0 96 Z"
                        fill={theme.waveMid}
                        fillOpacity="0.82"
                      />
                      <path
                        d="M0 44 C 95 14, 190 74, 295 36 C 370 10, 420 56, 460 36"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.45"
                        strokeWidth="2.2"
                      />
                    </svg>
                    {/* Front rich saturated wave */}
                    <svg
                      viewBox="0 0 460 96"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full"
                    >
                      <path
                        d="M0 58 C 115 28, 215 84, 330 48 C 395 28, 432 58, 460 46 L 460 96 L 0 96 Z"
                        fill={theme.waveFront}
                      />
                    </svg>
                  </div>

                  {/* Rich Same-Hue Wave Body with Effervescent Bubbles & Crisp White Caption */}
                  <div
                    style={{ backgroundColor: theme.waveFront }}
                    className="relative px-5 pt-2 pb-5 text-white space-y-3"
                  >
                    {/* Tiny floating effervescent bubble dots (Lumo signature!) */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                      <span className="absolute top-2 right-8 w-2 h-2 rounded-full bg-white/35 animate-bubble-rise" />
                      <span className="absolute top-9 right-16 w-1.5 h-1.5 rounded-full bg-white/45 animate-bubble-rise" />
                      <span className="absolute top-6 right-5 w-1 h-1 rounded-full bg-white/55" />
                      <span className="absolute bottom-14 left-5 w-1.5 h-1.5 rounded-full bg-white/25 animate-bubble-rise" />
                    </div>

                    {/* Editorial Caption Block */}
                    <div
                      onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
                      className="relative cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="text-[21px] font-bold tracking-[-0.02em] leading-snug text-white truncate">
                          {card.title}
                        </h2>
                        {card.price && (
                          <span className="shrink-0 text-[16px] font-bold tabular-nums text-white">
                            ¥{card.price.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-[12px] text-white/85 leading-[1.45] line-clamp-1 mt-0.5">
                        {card.subtitle}
                      </p>
                    </div>

                    {/* PK compact A/B chips nestled in wave */}
                    {card.type === 'pk' && card.optionA && card.optionB && (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-[14px] bg-white/16 backdrop-blur-xs border border-white/20 px-3 py-2 text-left">
                          <div className="text-[11px] font-bold text-white tabular-nums">
                            A · ¥{card.optionA.price.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-white/85 truncate mt-0.5">{card.optionA.name}</div>
                        </div>
                        <div className="rounded-[14px] bg-white/16 backdrop-blur-xs border border-white/20 px-3 py-2 text-left">
                          <div className="text-[11px] font-bold text-white/90 tabular-nums">
                            B · ¥{card.optionB.price.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-white/85 truncate mt-0.5">{card.optionB.name}</div>
                        </div>
                      </div>
                    )}

                    {/* Live vote consensus bar after voting (投票不秒切) */}
                    {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold tabular-nums text-white">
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

                    {/* Inside-Wave Crisp White Pill CTA */}
                    <div>
                      {card.type === 'dive' && !diveResult && (
                        <button
                          onClick={onOpenDiveDrawer}
                          style={{ color: theme.waveFront }}
                          className="w-full h-11 rounded-full bg-white text-[14px] font-bold shadow-[0_8px_20px_rgba(17,19,24,0.12)] active:scale-[0.98] transition-transform"
                        >
                          开始今日下潜
                        </button>
                      )}

                      {card.type === 'dive' && diveResult && (
                        <button
                          onClick={onOpenScorecard}
                          style={{ color: theme.waveFront }}
                          className="w-full h-11 rounded-full bg-white text-[14px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(17,19,24,0.12)] active:scale-[0.98]"
                        >
                          <Share2 className="w-4 h-4" strokeWidth={2.3} />
                          <span>晒零剧透战绩卡</span>
                        </button>
                      )}

                      {(card.type === 'wish' || card.type === 'pk') && (
                        <button
                          onClick={() => onOpenDetail(card)}
                          style={{ color: theme.waveFront }}
                          className="w-full h-11 rounded-full bg-white text-[14px] font-bold inline-flex items-center justify-center gap-1 shadow-[0_8px_20px_rgba(17,19,24,0.12)] active:scale-[0.98] transition-transform"
                        >
                          <span>{card.userVote ? `查看 ${card.comments.length} 条判官理由` : '展开纠结详情'}</span>
                          <ArrowUpRight className="w-4 h-4" strokeWidth={2.4} />
                        </button>
                      )}

                      {card.type === 'receipt' && (
                        <button
                          onClick={() => onOpenDetail(card)}
                          style={{ color: theme.pillText }}
                          className="w-full h-11 rounded-full bg-white text-[14px] font-bold inline-flex items-center justify-center gap-1 shadow-[0_8px_20px_rgba(17,19,24,0.12)] active:scale-[0.98]"
                        >
                          <span>看神评与平替</span>
                          <ArrowUpRight className="w-4 h-4" strokeWidth={2.4} />
                        </button>
                      )}

                      {card.type === 'party' && (
                        <button
                          onClick={onOpenParty}
                          style={{ color: theme.waveFront }}
                          className="w-full h-11 rounded-full bg-white text-[14px] font-bold shadow-[0_8px_20px_rgba(17,19,24,0.12)] active:scale-[0.98]"
                        >
                          进入炸弹房
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Two Standalone Equal-Width Action Buttons BELOW the Card */}
              <div className="relative z-10 grid grid-cols-2 gap-3 pt-3">
                {card.type === 'dive' && (
                  <>
                    <button
                      onClick={() => hasNext && onIndexChange(idx + 1)}
                      className="h-12 rounded-[16px] bg-white border border-black/6 text-[#111318]/80 text-[14px] font-semibold shadow-[0_4px_14px_rgba(17,19,24,0.04)] active:scale-[0.98] transition-transform"
                    >
                      跳过本题
                    </button>
                    <button
                      onClick={() => (diveResult ? onOpenDiveMatches() : onOpenDetail(card))}
                      className="h-12 rounded-[16px] bg-[#111318] text-white text-[14px] font-semibold shadow-[0_8px_20px_rgba(17,19,24,0.14)] active:scale-[0.98] transition-transform"
                    >
                      {diveResult ? '看撞脑洞的人' : '查看玩法'}
                    </button>
                  </>
                )}

                {(card.type === 'wish' || card.type === 'pk') && (
                  <>
                    <button
                      onClick={() => triggerVote(card.id, 'skip')}
                      className={`h-12 rounded-[16px] text-[15px] font-bold active:scale-[0.96] transition-all border ${
                        card.userVote === 'skip'
                          ? 'bg-[#111318] border-[#111318] text-white shadow-[0_8px_20px_rgba(17,19,24,0.18)]'
                          : 'bg-white border-black/8 text-[#111318] shadow-[0_4px_14px_rgba(17,19,24,0.04)]'
                      }`}
                    >
                      {card.type === 'pk' ? '选 B' : '拆'}
                    </button>
                    <button
                      onClick={() => triggerVote(card.id, 'buy')}
                      style={
                        card.userVote === 'buy'
                          ? { backgroundColor: theme.waveFront, borderColor: theme.waveFront, color: '#FFFFFF' }
                          : undefined
                      }
                      className={`h-12 rounded-[16px] text-[15px] font-bold active:scale-[0.96] transition-all border ${
                        card.userVote === 'buy'
                          ? 'shadow-[0_8px_20px_rgba(17,19,24,0.16)]'
                          : 'bg-[#111318] border-[#111318] text-white shadow-[0_8px_20px_rgba(17,19,24,0.14)]'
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
                      className="h-12 rounded-[16px] bg-white border border-black/6 text-[#111318]/80 text-[14px] font-semibold shadow-[0_4px_14px_rgba(17,19,24,0.04)] active:scale-[0.98]"
                    >
                      下一条
                    </button>
                    <button
                      onClick={() => onResonateReceipt(card.id)}
                      className="h-12 rounded-[16px] bg-[#111318] text-white text-[14px] font-semibold shadow-[0_8px_20px_rgba(17,19,24,0.14)] active:scale-[0.98] tabular-nums"
                    >
                      我也买过 {card.resonateCount || 412}
                    </button>
                  </>
                )}

                {card.type === 'party' && (
                  <>
                    <button
                      onClick={() => onIndexChange(0)}
                      className="h-12 rounded-[16px] bg-white border border-black/6 text-[#111318]/80 text-[14px] font-semibold shadow-[0_4px_14px_rgba(17,19,24,0.04)] active:scale-[0.98]"
                    >
                      回到顶部
                    </button>
                    <button
                      onClick={onOpenParty}
                      className="h-12 rounded-[16px] bg-[#111318] text-white text-[14px] font-semibold shadow-[0_8px_20px_rgba(17,19,24,0.14)] active:scale-[0.98]"
                    >
                      邀请群友
                    </button>
                  </>
                )}
              </div>

              {/* Subtle Swipe Up Hint */}
              <div className="relative z-10 flex items-center justify-center gap-1 pt-2 text-[11px] text-[#646A78]/70">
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
