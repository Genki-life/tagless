import React, { useEffect, useRef, useState } from 'react';
import { ChevronsUp, Compass, Users, MessageCircle, Stethoscope, Share2, Scissors } from 'lucide-react';
import { FeedCard, FeedFilter, RarityResult } from '../types';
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

function getCardBackdrop(card: FeedCard): { base: string; glow1: string; glow2: string } {
  switch (card.type) {
    case 'dive':
      return { base: '#2D1674', glow1: '#6C3CE9', glow2: '#3B82F6' };
    case 'wish':
      return { base: '#34165E', glow1: '#9333EA', glow2: '#EC4899' };
    case 'pk':
      return { base: '#16294B', glow1: '#2563EB', glow2: '#06B6D4' };
    case 'receipt':
      return { base: '#4A2016', glow1: '#EA580C', glow2: '#F59E0B' };
    case 'party':
    default:
      return { base: '#141724', glow1: '#4F46E5', glow2: '#F59E3F' };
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
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#1D1248] text-white">
        <p className="text-[14px] text-white/70">暂无内容</p>
        <button
          onClick={() => onFilterChange('all')}
          className="mt-3 px-4 py-2 rounded-full bg-white text-[#111318] text-[13px] font-semibold"
        >
          查看全部
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden select-none bg-[#180E3E]">
      {/* Top Floating Navigation Bar (Transparent over full-screen flowing aurora) */}
      <div className="absolute top-[42px] sm:top-[44px] left-0 right-0 z-30 px-4 flex items-center justify-between">
        <div className="flex items-center gap-5">
          {TABS.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  onFilterChange(t.key);
                  onIndexChange(0);
                }}
                className="relative py-1.5 text-[15px] font-semibold transition-colors"
              >
                <span className={active ? 'text-white' : 'text-white/55'}>{t.label}</span>
                {active && (
                  <span className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 w-4 h-[2.5px] rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {showRecallPill && (
          <button
            onClick={() => onIndexChange(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-[11px] font-medium active:scale-95"
          >
            <Compass className="w-3 h-3 text-[#FFD21E]" />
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
          const palette = getCardBackdrop(card);
          const totalVotes = card.buyVotes + card.skipVotes;
          const buyPct = totalVotes > 0 ? Math.round((card.buyVotes / totalVotes) * 100) : 50;
          const skipPct = 100 - buyPct;
          const hasNext = idx < cards.length - 1;

          return (
            <section
              key={card.id}
              style={{ backgroundColor: palette.base }}
              className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[96px] pb-[84px] px-4 overflow-hidden text-white"
            >
              {/* Full-Screen Flowing Silk Aurora Background Waves (Top 36%) */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[280px] overflow-hidden"
                aria-hidden="true"
              >
                <div
                  style={{
                    background: `radial-gradient(ellipse 90% 60% at 25% 15%, ${palette.glow1} 0%, transparent 70%), radial-gradient(ellipse 80% 55% at 85% 10%, ${palette.glow2} 0%, transparent 65%)`,
                  }}
                  className="absolute inset-0 opacity-80"
                />
                <svg
                  viewBox="0 0 390 220"
                  className="absolute top-0 left-0 w-full h-full opacity-35"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M-20 110 C 80 40, 180 170, 290 80 C 340 40, 380 65, 410 50 L 410 0 L -20 0 Z"
                    fill="url(#silkWave)"
                  />
                  <defs>
                    <linearGradient id="silkWave" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Row 1: Title + Subtle Tag (Matches reference top-left title + top-right translucent tag) */}
              <div className="relative z-10 flex items-center justify-between gap-2 pt-1 pb-3">
                <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-white truncate">
                  {card.title}
                </h2>
                <button
                  onClick={() => onQuickChatAuthor(card)}
                  className="shrink-0 px-2.5 py-1 rounded-[6px] bg-white/10 border border-white/15 text-[11px] font-medium text-white/80 tabular-nums active:scale-95"
                >
                  {card.price ? `¥${card.price.toLocaleString()} · @${card.author}` : `@${card.author}`}
                </button>
              </div>

              {/* Row 2: Translucent Frosted Patch Card (贴片式大卡片) with Tear & Stamp FX */}
              <div
                className={`relative z-10 flex-1 rounded-[22px] bg-white/[0.08] backdrop-blur-md border border-white/[0.12] px-5 py-5 flex flex-col items-center justify-between overflow-hidden transition-transform ${
                  animatingAction?.cardId === card.id && animatingAction.kind === 'tear' ? 'animate-tear-rip' : ''
                }`}
              >
                {/* 「准」字朱砂印章覆盖层（点击“准”时重磅盖下并保留） */}
                {card.type === 'wish' && card.userVote === 'buy' && (
                  <div
                    key={`stamp-${animatingAction?.cardId === card.id ? animatingAction.key : 'static'}`}
                    className="pointer-events-none absolute top-11 right-5 z-30 animate-stamp-slam"
                  >
                    <div className="w-[84px] h-[84px] rounded-full border-[3.5px] border-[#FF4D4F] bg-[#FF4D4F]/12 backdrop-blur-[1px] flex items-center justify-center shadow-[0_6px_18px_rgba(255,77,79,0.28)]">
                      <div className="w-[70px] h-[70px] rounded-full border-[1.2px] border-dashed border-[#FF4D4F]/90 flex flex-col items-center justify-center">
                        <span className="text-[32px] font-bold leading-none text-[#FF4D4F] tracking-tighter">准</span>
                        <span className="text-[8px] font-bold tracking-[0.18em] text-[#FF4D4F]/90 mt-0.5">APPROVED</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 「拆」撕签裂痕与飞散纸片动效（点击“拆”时触发并保留撕口痕迹） */}
                {card.type === 'wish' && card.userVote === 'skip' && (
                  <>
                    {/* Diagonal jagged rip seam across card */}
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
                        strokeOpacity="0.88"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="animate-tear-slash"
                      />
                      <path
                        d="M -10 124 L 38 140 L 68 122 L 108 152 L 146 130 L 184 166 L 222 146 L 266 178 L 330 160"
                        fill="none"
                        stroke="#0B0C10"
                        strokeOpacity="0.35"
                        strokeWidth="2.5"
                        className="animate-tear-slash"
                      />
                    </svg>

                    {/* Flying paper tear shards during active tear */}
                    {animatingAction?.cardId === card.id && animatingAction.kind === 'tear' && (
                      <div key={`shards-${animatingAction.key}`} className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                        <div className="absolute top-[36%] left-[28%] w-10 h-6 bg-white/85 rounded-xs animate-shard-left" />
                        <div className="absolute top-[42%] right-[26%] w-9 h-5 bg-[#FFD21E]/90 rounded-xs animate-shard-right" />
                      </div>
                    )}

                    {/* Persistent Torn Tag Stamp */}
                    <div className="pointer-events-none absolute top-11 right-5 z-30 rotate-[10deg]">
                      <div className="px-3 py-1.5 rounded-[8px] border-[2px] border-dashed border-white/85 bg-[#111318]/75 backdrop-blur-xs text-white flex items-center gap-1 shadow-md">
                        <Scissors className="w-3.5 h-3.5 text-[#FFD21E]" strokeWidth={2.2} />
                        <span className="text-[13px] font-bold tracking-wider">已拆签</span>
                      </div>
                    </div>
                  </>
                )}
                {/* Top compact meta row inside patch */}
                <div className="w-full flex items-center justify-between text-[11px] text-white/65">
                  <span>{card.category}</span>
                  <div className="flex items-center gap-3">
                    {card.type !== 'party' && (
                      <button
                        onClick={() => onOpenDetail(card)}
                        className="inline-flex items-center gap-1 hover:text-white tabular-nums"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{card.comments.length}</span>
                      </button>
                    )}
                    {(card.type === 'wish' || card.type === 'pk') && (
                      <button
                        onClick={() => onOpenGroup(card.groupId)}
                        className="inline-flex items-center gap-1 hover:text-white tabular-nums"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{Math.max(12, totalVotes)}</span>
                      </button>
                    )}
                    {card.price && card.price >= 500 && card.type !== 'receipt' && (
                      <button
                        onClick={() => onCallEmergency(card)}
                        className="inline-flex items-center gap-1 text-[#FFD21E]"
                      >
                        <Stethoscope className="w-3.5 h-3.5" />
                        <span>急诊</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Center Sticker Subject or Flipped Dive Score */}
                <div
                  onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
                  className="flex-1 flex flex-col items-center justify-center w-full cursor-pointer my-1"
                >
                  {card.type === 'dive' && diveResult ? (
                    <div className="text-center space-y-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-[#FFD21E] text-[#111318] text-[12px] font-bold tabular-nums">
                        {diveResult.percentileText} · {diveResult.rankTitle}
                      </span>
                      <div className="text-[42px] font-bold tracking-[-0.03em] text-white tabular-nums leading-none pt-1">
                        {diveResult.depthMeters.toLocaleString()}m
                      </div>
                      <p className="text-[13px] text-white/75 leading-[1.5] max-w-[240px] mx-auto">
                        {diveResult.quip}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <StickerArt card={card} compact={card.type === 'pk'} />

                      {/* PK compact price line */}
                      {card.type === 'pk' && card.optionA && card.optionB && (
                        <div className="w-full grid grid-cols-2 gap-2 mt-3">
                          <div className="rounded-[12px] bg-white/10 border border-white/12 px-3 py-2 text-left">
                            <div className="text-[11px] font-bold text-[#FFD21E] tabular-nums">
                              A · ¥{card.optionA.price.toLocaleString()}
                            </div>
                            <div className="text-[12px] text-white/90 truncate mt-0.5">{card.optionA.name}</div>
                          </div>
                          <div className="rounded-[12px] bg-white/10 border border-white/12 px-3 py-2 text-left">
                            <div className="text-[11px] font-bold text-white/75 tabular-nums">
                              B · ¥{card.optionB.price.toLocaleString()}
                            </div>
                            <div className="text-[12px] text-white/90 truncate mt-0.5">{card.optionB.name}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Inside-Card Primary Highlight CTA (Reference's iconic golden-yellow pill!) */}
                <div className="w-full space-y-2.5 pt-2">
                  {/* Live vote progress bar inside patch after voting (投票不秒切) */}
                  {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
                    <div className="w-full space-y-1.5 pb-1">
                      <div className="flex justify-between text-[12px] font-semibold tabular-nums">
                        <span className="text-[#FFD21E]">
                          {card.type === 'pk' ? '选 A' : '准'} {buyPct}%
                        </span>
                        <span className="text-white/75">
                          {card.type === 'pk' ? '选 B' : '拆'} {skipPct}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full bg-[#FFD21E] transition-all duration-500"
                          style={{ width: `${buyPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {card.type === 'dive' && !diveResult && (
                    <button
                      onClick={onOpenDiveDrawer}
                      className="w-full h-12 rounded-[14px] bg-[#FFD21E] text-[#111318] text-[15px] font-semibold active:scale-[0.98] transition-transform shadow-[0_8px_20px_rgba(255,210,30,0.25)]"
                    >
                      开始挑战
                    </button>
                  )}

                  {card.type === 'dive' && diveResult && (
                    <button
                      onClick={onOpenScorecard}
                      className="w-full h-12 rounded-[14px] bg-[#FFD21E] text-[#111318] text-[15px] font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      <Share2 className="w-4 h-4" strokeWidth={2.2} />
                      <span>晒零剧透战绩卡</span>
                    </button>
                  )}

                  {(card.type === 'wish' || card.type === 'pk') && (
                    <button
                      onClick={() => onOpenDetail(card)}
                      className="w-full h-11 rounded-[14px] bg-[#FFD21E] text-[#111318] text-[14px] font-semibold active:scale-[0.98] transition-transform"
                    >
                      {card.userVote ? `查看 ${card.comments.length} 条判官理由` : `看纠结详情`}
                    </button>
                  )}

                  {card.type === 'receipt' && (
                    <button
                      onClick={() => onOpenDetail(card)}
                      className="w-full h-11 rounded-[14px] bg-[#FFD21E] text-[#111318] text-[14px] font-semibold active:scale-[0.98]"
                    >
                      看神评与平替
                    </button>
                  )}

                  {card.type === 'party' && (
                    <button
                      onClick={onOpenParty}
                      className="w-full h-12 rounded-[14px] bg-[#FFD21E] text-[#111318] text-[15px] font-semibold active:scale-[0.98]"
                    >
                      进入炸弹房
                    </button>
                  )}
                </div>
              </div>

              {/* Row 3: Two Standalone Equal-Width Buttons BELOW the Patch Card */}
              <div className="relative z-10 grid grid-cols-2 gap-3 pt-3.5">
                {card.type === 'dive' && (
                  <>
                    <button
                      onClick={() => hasNext && onIndexChange(idx + 1)}
                      className="h-12 rounded-[14px] bg-white/[0.12] border border-white/10 text-white/90 text-[14px] font-medium active:scale-[0.98] transition-transform"
                    >
                      跳过本题
                    </button>
                    <button
                      onClick={() => (diveResult ? onOpenDiveMatches() : onOpenDetail(card))}
                      className="h-12 rounded-[14px] bg-white text-[#111318] text-[14px] font-semibold active:scale-[0.98] transition-transform"
                    >
                      {diveResult ? '看撞脑洞的人' : '查看玩法'}
                    </button>
                  </>
                )}

                {(card.type === 'wish' || card.type === 'pk') && (
                  <>
                    <button
                      onClick={() => triggerVote(card.id, 'skip')}
                      className={`h-12 rounded-[14px] text-[15px] font-semibold active:scale-[0.96] transition-all border ${
                        card.userVote === 'skip'
                          ? 'bg-white/25 border-white text-white'
                          : 'bg-white/[0.12] border-white/10 text-white/95'
                      }`}
                    >
                      {card.type === 'pk' ? '选 B' : '拆'}
                    </button>
                    <button
                      onClick={() => triggerVote(card.id, 'buy')}
                      className={`h-12 rounded-[14px] text-[15px] font-semibold active:scale-[0.96] transition-all ${
                        card.userVote === 'buy'
                          ? 'bg-[#FFD21E] text-[#111318]'
                          : 'bg-white text-[#111318]'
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
                      className="h-12 rounded-[14px] bg-white/[0.12] border border-white/10 text-white/90 text-[14px] font-medium active:scale-[0.98]"
                    >
                      下一条
                    </button>
                    <button
                      onClick={() => onResonateReceipt(card.id)}
                      className="h-12 rounded-[14px] bg-white text-[#111318] text-[14px] font-semibold active:scale-[0.98] tabular-nums"
                    >
                      我也买过 {card.resonateCount || 412}
                    </button>
                  </>
                )}

                {card.type === 'party' && (
                  <>
                    <button
                      onClick={() => onIndexChange(0)}
                      className="h-12 rounded-[14px] bg-white/[0.12] border border-white/10 text-white/90 text-[14px] font-medium active:scale-[0.98]"
                    >
                      回到顶部
                    </button>
                    <button
                      onClick={onOpenParty}
                      className="h-12 rounded-[14px] bg-white text-[#111318] text-[14px] font-semibold active:scale-[0.98]"
                    >
                      邀请群友
                    </button>
                  </>
                )}
              </div>

              {/* Row 4: Subtle Swipe Up Hint */}
              <div className="relative z-10 flex items-center justify-center gap-1 pt-2.5 text-[11px] text-white/45">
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
