import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Compass,
  Users,
  ThumbsUp,
  Ban,
  Sparkles,
  Share2,
  MessageCircle,
  Flame,
  ArrowRight,
  Check,
  Stethoscope,
  Plus,
} from 'lucide-react';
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

const FILTER_LABELS: Record<FeedFilter, string> = {
  all: '今日选择',
  wish: '心愿单',
  pk: '选哪个',
  receipt: '旧账单',
};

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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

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

  const activeCard = cards[Math.min(activeIndex, Math.max(0, cards.length - 1))];
  const isDarkActive = activeCard?.type === 'party';
  const showRecallPill = filter === 'all' && activeIndex > 0 && !diveResult;

  if (cards.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#F7F8FA]">
        <p className="text-[14px] text-[#646A78]">暂无内容</p>
        <button
          onClick={() => onFilterChange('all')}
          className="mt-3 px-4 py-2 rounded-full bg-[#111318] text-white text-[13px] font-medium"
        >
          查看全部
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 relative overflow-hidden select-none">
      {/* Ultra-minimal Floating Top Header */}
      <div className="absolute top-[42px] sm:top-[44px] left-4 right-4 z-30 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto relative">
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full backdrop-blur-md text-[15px] font-semibold tracking-[-0.02em] transition-colors ${
              isDarkActive
                ? 'bg-white/15 text-white border border-white/15'
                : 'bg-white/80 text-[#111318] border border-black/5 shadow-xs'
            }`}
          >
            <span>{FILTER_LABELS[filter]}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} strokeWidth={2.2} />
          </button>

          {showRecallPill && (
            <button
              onClick={() => onIndexChange(0)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium shadow-md active:scale-95 transition-transform"
            >
              <Compass className="w-3.5 h-3.5 text-[#F59E3F]" strokeWidth={2} />
              <span>待下潜</span>
            </button>
          )}

          {dropdownOpen && (
            <div className="absolute left-0 top-11 w-36 bg-white/95 backdrop-blur-xl rounded-[18px] shadow-[0_18px_42px_rgba(17,19,24,0.16)] border border-black/6 p-1.5 z-50">
              {(Object.keys(FILTER_LABELS) as FeedFilter[]).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    onFilterChange(key);
                    onIndexChange(0);
                    setDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[12px] text-[13px] font-medium text-left transition-colors ${
                    filter === key ? 'bg-[#111318] text-white' : 'text-[#111318] hover:bg-[#F4F5F8]'
                  }`}
                >
                  <span>{key === 'all' ? '全部' : FILTER_LABELS[key]}</span>
                  {filter === key && <Check className="w-3.5 h-3.5" strokeWidth={2.2} />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Vertical Snap Feed */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar scroll-smooth"
      >
        {cards.map((card) => {
          const isDark = card.type === 'party';
          const totalVotes = card.buyVotes + card.skipVotes;
          const buyPct = totalVotes > 0 ? Math.round((card.buyVotes / totalVotes) * 100) : 50;
          const skipPct = 100 - buyPct;

          return (
            <section
              key={card.id}
              style={{
                background: isDark
                  ? 'radial-gradient(circle at 50% 35%, #232838 0%, #0E1016 78%)'
                  : `radial-gradient(circle at 50% 34%, #FFFFFF 0%, ${card.surfaceColor} 68%)`,
              }}
              className={`h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[96px] pb-[94px] overflow-hidden ${
                isDark ? 'text-white' : 'text-[#111318]'
              }`}
            >
              {/* Minimal Left Spec Chips (Max 2 chips, zero verbose labels) */}
              <div className="absolute left-4 top-[106px] z-20 flex flex-col items-start gap-1.5">
                {card.price && (
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-black/6 text-[13px] font-bold text-[#111318] tabular-nums shadow-xs">
                    ¥{card.price.toLocaleString()}
                  </span>
                )}
                <span
                  className={`px-2.5 py-1 rounded-full backdrop-blur-md text-[11px] font-medium border ${
                    isDark
                      ? 'bg-white/10 border-white/15 text-white/85'
                      : 'bg-white/75 border-black/6 text-[#111318]/75'
                  }`}
                >
                  {card.category}
                </span>
                {card.settlement && (
                  <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                    已结案
                  </span>
                )}
              </div>

              {/* Right TikTok Action Rail */}
              <div className="absolute right-3.5 bottom-[194px] z-20 flex flex-col items-center gap-4">
                <button
                  onClick={() => onQuickChatAuthor(card)}
                  className="relative flex flex-col items-center active:scale-90 transition-transform"
                  aria-label="找发起人单聊"
                >
                  <div
                    style={{ backgroundColor: card.authorBg }}
                    className={`w-11 h-11 rounded-full flex items-center justify-center text-[14px] font-semibold ring-2 ring-white shadow-md ${
                      card.authorBg === '#111318' ? 'text-white' : 'text-[#111318]'
                    }`}
                  >
                    {card.authorChar}
                  </div>
                  <span className="w-5 h-5 -mt-2.5 rounded-full bg-[#F59E3F] text-[#111318] flex items-center justify-center ring-2 ring-white">
                    <Plus className="w-3 h-3" strokeWidth={2.8} />
                  </span>
                </button>

                {card.type !== 'party' && (
                  <button
                    onClick={() => onOpenDetail(card)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md shadow-xs border ${
                        isDark
                          ? 'bg-white/15 border-white/15 text-white'
                          : 'bg-white/85 border-black/6 text-[#111318]'
                      }`}
                    >
                      <MessageCircle className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <span className={`text-[11px] font-semibold tabular-nums ${isDark ? 'text-white' : 'text-[#111318]'}`}>
                      {card.comments.length}
                    </span>
                  </button>
                )}

                {(card.type === 'wish' || card.type === 'pk') && (
                  <button
                    onClick={() => onOpenGroup(card.groupId)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-white/85 backdrop-blur-md border border-black/6 text-[#111318] flex items-center justify-center shadow-xs">
                      <Users className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <span className="text-[11px] font-semibold text-[#111318] tabular-nums">
                      {Math.max(12, totalVotes)}
                    </span>
                  </button>
                )}

                {card.price && card.price >= 500 && card.type !== 'receipt' && (
                  <button
                    onClick={() => onCallEmergency(card)}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#FCEFE4] border border-[#F59E3F]/40 text-[#111318] flex items-center justify-center shadow-xs">
                      <Stethoscope className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <span className="text-[10px] font-semibold text-[#111318]">急诊</span>
                  </button>
                )}

                {card.type === 'dive' && diveResult && (
                  <button
                    onClick={onOpenScorecard}
                    className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#111318] text-white flex items-center justify-center shadow-md">
                      <Share2 className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <span className="text-[10px] font-semibold text-[#111318]">战绩</span>
                  </button>
                )}
              </div>

              {/* Center Oversized Sticker Stage */}
              <div
                onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
                className="flex-1 flex flex-col items-center justify-center px-14 cursor-pointer"
              >
                {card.type === 'dive' && diveResult ? (
                  <div className="w-full max-w-[252px] bg-white/92 backdrop-blur-xl rounded-[26px] p-5 text-left shadow-[0_18px_42px_rgba(17,19,24,0.10)] border border-white">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#111318] text-white text-[11px] font-semibold tabular-nums">
                        {diveResult.percentileText}
                      </span>
                      <span className="text-[11px] font-semibold text-[#111318] tabular-nums">+{diveResult.points}</span>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-[32px] font-semibold tracking-[-0.03em] text-[#111318] tabular-nums leading-none">
                        {diveResult.depthMeters.toLocaleString()}m
                      </span>
                      <span className="text-[13px] font-semibold text-[#646A78]">{diveResult.rankTitle}</span>
                    </div>
                    <p className="mt-2 text-[12px] leading-[1.5] text-[#646A78] line-clamp-2">{diveResult.quip}</p>
                  </div>
                ) : (
                  <div className="scale-[1.14] transition-transform duration-300">
                    <StickerArt card={card} />
                  </div>
                )}

                {/* Minimal PK Price Pills */}
                {card.type === 'pk' && card.optionA && card.optionB && (
                  <div className="w-full grid grid-cols-2 gap-2 mt-4">
                    <div className="bg-white/90 backdrop-blur-md rounded-[14px] px-3 py-2 text-left border border-black/6">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#111318]">A</span>
                        <span className="text-[12px] font-semibold tabular-nums">¥{card.optionA.price.toLocaleString()}</span>
                      </div>
                      <div className="text-[11px] text-[#646A78] mt-0.5 truncate">{card.optionA.name}</div>
                    </div>
                    <div className="bg-white/90 backdrop-blur-md rounded-[14px] px-3 py-2 text-left border border-black/6">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#F59E3F]">B</span>
                        <span className="text-[12px] font-semibold tabular-nums">¥{card.optionB.price.toLocaleString()}</span>
                      </div>
                      <div className="text-[11px] text-[#646A78] mt-0.5 truncate">{card.optionB.name}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Minimal Bottom Title + Action Bar (Zero subtitle clutter!) */}
              <div className="px-4 space-y-3 z-20">
                <div
                  onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
                  className="pr-14 text-left cursor-pointer"
                >
                  <div className={`text-[12px] font-medium ${isDark ? 'text-white/65' : 'text-[#111318]/60'}`}>
                    @{card.author}
                  </div>
                  <h2
                    className={`text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] mt-0.5 ${
                      isDark ? 'text-white' : 'text-[#111318]'
                    }`}
                  >
                    {card.title}
                  </h2>
                </div>

                {card.type === 'dive' && !diveResult && (
                  <button
                    onClick={onOpenDiveDrawer}
                    className="w-full h-12 rounded-full bg-[#111318] text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_26px_rgba(17,19,24,0.22)] active:scale-[0.98]"
                  >
                    <Sparkles className="w-4 h-4 text-[#F59E3F]" strokeWidth={2} />
                    <span>交出解法</span>
                  </button>
                )}

                {card.type === 'dive' && diveResult && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={onOpenScorecard}
                      className="h-12 rounded-full bg-[#111318] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98]"
                    >
                      <Share2 className="w-4 h-4" strokeWidth={2} />
                      <span>晒战绩</span>
                    </button>
                    <button
                      onClick={onOpenDiveMatches}
                      className="h-12 rounded-full bg-white/92 backdrop-blur-md text-[#111318] text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-sm border border-black/6 active:scale-[0.98]"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={2} />
                      <span>撞脑洞</span>
                    </button>
                  </div>
                )}

                {(card.type === 'wish' || card.type === 'pk') && !card.userVote && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => onVote(card.id, 'buy')}
                      className="h-12 rounded-full bg-[#111318] text-white text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-[0_8px_22px_rgba(17,19,24,0.18)] active:scale-[0.98]"
                    >
                      <ThumbsUp className="w-4 h-4" strokeWidth={2} />
                      <span>{card.type === 'pk' ? '选 A' : '支持买'}</span>
                    </button>
                    <button
                      onClick={() => onVote(card.id, 'skip')}
                      className="h-12 rounded-full bg-white/92 backdrop-blur-md text-[#111318] text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm border border-black/6 active:scale-[0.98]"
                    >
                      <Ban className="w-4 h-4" strokeWidth={2} />
                      <span>{card.type === 'pk' ? '选 B' : '劝退'}</span>
                    </button>
                  </div>
                )}

                {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
                  <div className="bg-white/92 backdrop-blur-xl rounded-[20px] px-4 py-3 space-y-2 shadow-sm border border-white">
                    <div className="flex items-center justify-between text-[12px] font-semibold tabular-nums">
                      <span>
                        {card.type === 'pk' ? '选 A' : '支持'} {buyPct}%
                      </span>
                      <span className="text-[#646A78]">
                        {card.type === 'pk' ? '选 B' : '劝退'} {skipPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E5E7EE] overflow-hidden">
                      <div className="h-full bg-[#111318] transition-all duration-500" style={{ width: `${buyPct}%` }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#646A78]">上滑下一条</span>
                      <button
                        onClick={() => onOpenGroup(card.groupId)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium"
                      >
                        <span>进群</span>
                      </button>
                    </div>
                  </div>
                )}

                {card.type === 'receipt' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={() => onResonateReceipt(card.id)}
                      className="h-12 rounded-full bg-[#111318] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] tabular-nums"
                    >
                      <Flame className="w-4 h-4 text-[#F59E3F]" strokeWidth={2} />
                      <span>我也买过 {card.resonateCount || 412}</span>
                    </button>
                    <button
                      onClick={() => onOpenDetail(card)}
                      className="h-12 rounded-full bg-white/92 backdrop-blur-md text-[#111318] text-[13px] font-semibold flex items-center justify-center gap-1.5 shadow-sm border border-black/6 active:scale-[0.98]"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={2} />
                      <span>看神评</span>
                    </button>
                  </div>
                )}

                {card.type === 'party' && (
                  <button
                    onClick={onOpenParty}
                    className="w-full h-12 rounded-full bg-[#F59E3F] text-[#111318] text-[14px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <span>开一局</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
