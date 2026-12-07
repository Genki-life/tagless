import React, { useRef, useState } from 'react';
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
}

const FILTER_LABELS: Record<FeedFilter, string> = {
  all: '今日选择',
  wish: '仅看心愿单',
  pk: '仅看选哪个PK',
  receipt: '仅看旧账单',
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
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const wheelLock = useRef<number>(0);
  const touchStartY = useRef<number | null>(null);

  const safeIndex = Math.min(activeIndex, Math.max(0, cards.length - 1));
  const card = cards[safeIndex];
  const nextCard = cards[safeIndex + 1];

  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - wheelLock.current < 340) return;
    if (Math.abs(e.deltaY) > 24) {
      wheelLock.current = now;
      if (e.deltaY > 0 && safeIndex < cards.length - 1) {
        onIndexChange(safeIndex + 1);
      } else if (e.deltaY < 0 && safeIndex > 0) {
        onIndexChange(safeIndex - 1);
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const dy = touchStartY.current - e.changedTouches[0].clientY;
    touchStartY.current = null;
    if (dy > 42 && safeIndex < cards.length - 1) {
      onIndexChange(safeIndex + 1);
    } else if (dy < -42 && safeIndex > 0) {
      onIndexChange(safeIndex - 1);
    }
  };

  if (!card) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-[15px] text-[#646A78]">该筛选下暂无卡片</p>
        <button
          onClick={() => onFilterChange('all')}
          className="mt-3 px-4 py-2 rounded-full bg-[#111318] text-white text-[13px] font-medium"
        >
          查看全部推荐
        </button>
      </div>
    );
  }

  const isDarkCard = card.type === 'party';
  const totalVotes = card.buyVotes + card.skipVotes;
  const buyPct = totalVotes > 0 ? Math.round((card.buyVotes / totalVotes) * 100) : 50;
  const skipPct = 100 - buyPct;

  // Recall pill appears ONLY when user swiped past Card 1 and hasn't answered today's dive
  const showRecallPill = filter === 'all' && safeIndex > 0 && !diveResult;

  return (
    <div
      className="flex-1 flex flex-col px-4 pt-2 pb-[92px] relative overflow-hidden select-none"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Minimalist Top Header — Right side strictly blank per v3.0 */}
      <div className="flex items-center gap-2.5 h-11 relative z-20 px-1">
        <button
          onClick={() => setDropdownOpen((v) => !v)}
          className="flex items-center gap-1.5 text-[21px] font-semibold tracking-[-0.02em] text-[#111318] active:opacity-70"
        >
          <span>{FILTER_LABELS[filter]}</span>
          <ChevronDown className={`w-5 h-5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} strokeWidth={2} />
        </button>

        {showRecallPill && (
          <button
            onClick={() => onIndexChange(0)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF0FC] text-[#111318] text-[12px] font-medium border border-[#98B5FF]/40 shadow-xs active:scale-95 transition-transform"
          >
            <Compass className="w-3.5 h-3.5" strokeWidth={2} />
            <span>今日一题待下潜</span>
          </button>
        )}

        {dropdownOpen && (
          <div className="absolute left-0 top-12 w-44 bg-white rounded-[20px] shadow-[0_16px_40px_rgba(17,19,24,0.12)] border border-black/5 p-1.5 z-40">
            {(Object.keys(FILTER_LABELS) as FeedFilter[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  onFilterChange(key);
                  onIndexChange(0);
                  setDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[14px] text-[13px] font-medium text-left transition-colors ${
                  filter === key ? 'bg-[#111318] text-white' : 'text-[#111318] hover:bg-[#F4F5F8]'
                }`}
              >
                <span>{key === 'all' ? '全部推荐' : FILTER_LABELS[key]}</span>
                {filter === key && <Check className="w-3.5 h-3.5" strokeWidth={2.2} />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Active Card */}
      <div className="flex-1 relative mt-1.5 flex flex-col">
        <div
          key={card.id}
          style={{ backgroundColor: card.surfaceColor }}
          className={`flex-1 rounded-[32px] p-5 flex flex-col justify-between relative overflow-hidden transition-all duration-300 shadow-[0_12px_32px_rgba(17,19,24,0.06)] ${
            isDarkCard ? 'text-white' : 'text-[#111318]'
          }`}
        >
          {/* Top-left pill ONLY (Top-right strictly blank per v3.0) */}
          <div className="flex items-center justify-between">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium ${
                isDarkCard
                  ? 'bg-white/12 text-white'
                  : 'bg-white/85 text-[#111318] shadow-[0_2px_8px_rgba(17,19,24,0.04)]'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E3F]" />
              <span className="tabular-nums">{card.statusLabel}</span>
            </div>
            {card.settlement && (
              <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium">
                {card.settlement.label}
              </span>
            )}
          </div>

          {/* Center Hero Visual — Clickable to open full detail */}
          <div
            onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
            className="flex-1 flex flex-col items-center justify-center my-1 cursor-pointer"
          >
            {card.type === 'dive' && diveResult ? (
              <div className="w-full bg-white/85 backdrop-blur-md rounded-[24px] p-5 text-left shadow-[0_8px_24px_rgba(17,19,24,0.06)]">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-semibold tabular-nums">
                    {diveResult.percentileText}
                  </span>
                  <span className="text-[12px] font-medium text-[#111318]/65">{diveResult.label}</span>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-[32px] font-semibold tracking-[-0.03em] text-[#111318] tabular-nums leading-none">
                    {diveResult.depthMeters.toLocaleString()}m
                  </span>
                  <span className="text-[15px] font-semibold text-[#111318]/75">{diveResult.rankTitle}</span>
                </div>
                <p className="mt-2.5 text-[13px] leading-[1.55] text-[#111318]/75">{diveResult.quip}</p>
                <div className="mt-3 pt-3 border-t border-black/6 flex items-center justify-between text-[12px]">
                  <span className="text-[#111318]/55">你的解法：{diveResult.answerText}</span>
                  <span className="font-semibold text-[#111318] tabular-nums">+{diveResult.points} 清醒值</span>
                </div>
              </div>
            ) : (
              <StickerArt card={card} />
            )}

            {/* PK Comparison Strips */}
            {card.type === 'pk' && card.optionA && card.optionB && (
              <div className="w-full grid grid-cols-2 gap-2.5 mt-2">
                <div className="bg-white/90 rounded-[18px] p-3 text-left border border-black/5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#111318] text-white">A</span>
                    <span className="text-[13px] font-semibold tabular-nums">¥{card.optionA.price.toLocaleString()}</span>
                  </div>
                  <div className="text-[12px] font-semibold text-[#111318] mt-1.5 line-clamp-1">{card.optionA.name}</div>
                  <div className="text-[11px] text-[#646A78] mt-0.5 line-clamp-1">{card.optionA.tag}</div>
                </div>
                <div className="bg-white/90 rounded-[18px] p-3 text-left border border-black/5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#F59E3F] text-[#111318]">B</span>
                    <span className="text-[13px] font-semibold tabular-nums">¥{card.optionB.price.toLocaleString()}</span>
                  </div>
                  <div className="text-[12px] font-semibold text-[#111318] mt-1.5 line-clamp-1">{card.optionB.name}</div>
                  <div className="text-[11px] text-[#646A78] mt-0.5 line-clamp-1">{card.optionB.tag}</div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Editorial Content Block (Left-aligned) */}
          <div className="space-y-3.5">
            {/* Title + Avatars Row */}
            <div
              onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
              className="cursor-pointer text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center -space-x-2">
                  {card.avatars.slice(0, 5).map((av, idx) => (
                    <div
                      key={`${av.char}-${idx}`}
                      style={{ backgroundColor: av.bg, color: av.text }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ring-2 ${
                        av.stance === 'buy'
                          ? 'ring-emerald-400'
                          : av.stance === 'skip'
                          ? 'ring-[#F59E3F]'
                          : isDarkCard
                          ? 'ring-[#111318]'
                          : 'ring-white'
                      } ${idx === card.avatars.length - 1 && card.userVote ? 'animate-fly-in' : ''}`}
                    >
                      {av.char}
                    </div>
                  ))}
                </div>
                <span className={`text-[12px] font-medium ${isDarkCard ? 'text-white/60' : 'text-[#111318]/55'}`}>
                  点此看详情
                </span>
              </div>

              <h2
                className={`text-[21px] font-semibold leading-[1.25] tracking-[-0.02em] ${
                  isDarkCard ? 'text-white' : 'text-[#111318]'
                }`}
              >
                {card.title}
              </h2>
              <p
                className={`text-[13px] leading-[1.45] mt-1 line-clamp-1 ${
                  isDarkCard ? 'text-white/70' : 'text-[#111318]/65'
                }`}
              >
                {card.subtitle}
              </p>
            </div>

            {/* Action Area by Card Type */}
            {card.type === 'dive' && !diveResult && (
              <button
                onClick={onOpenDiveDrawer}
                className="w-full h-12 rounded-full bg-[#111318] text-white text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-[0_6px_18px_rgba(17,19,24,0.16)]"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                <span>交出我的解法（今日仅 1 次）</span>
              </button>
            )}

            {card.type === 'dive' && diveResult && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={onOpenScorecard}
                  className="h-12 rounded-full bg-[#111318] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                >
                  <Share2 className="w-4 h-4" strokeWidth={2} />
                  <span>晒零剧透战绩卡</span>
                </button>
                <button
                  onClick={onOpenDiveMatches}
                  className="h-12 rounded-full bg-white text-[#111318] text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={2} />
                  <span>看撞脑洞的人</span>
                </button>
              </div>
            )}

            {(card.type === 'wish' || card.type === 'pk') && !card.userVote && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onVote(card.id, 'buy')}
                  className="h-12 rounded-full bg-[#111318] text-white text-[14px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                >
                  <ThumbsUp className="w-4 h-4" strokeWidth={2} />
                  <span>{card.type === 'pk' ? '选 A 一步到位' : '支持买'}</span>
                </button>
                <button
                  onClick={() => onVote(card.id, 'skip')}
                  className="h-12 rounded-full bg-white text-[#111318] text-[14px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform shadow-xs"
                >
                  <Ban className="w-4 h-4" strokeWidth={2} />
                  <span>{card.type === 'pk' ? '选 B 先租防灰' : '劝退'}</span>
                </button>
              </div>
            )}

            {/* Vote-in-place state (投票不秒切原则) */}
            {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
              <div className="bg-white/90 rounded-[20px] p-3 space-y-2.5">
                <div className="flex items-center justify-between text-[12px] font-semibold tabular-nums">
                  <span>
                    {card.type === 'pk' ? '选 A' : '支持买'} {buyPct}%
                  </span>
                  <span className="text-[#646A78]">
                    {card.type === 'pk' ? '选 B' : '劝退'} {skipPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#E5E7EE] overflow-hidden flex">
                  <div className="h-full bg-[#111318] transition-all duration-500" style={{ width: `${buyPct}%` }} />
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[11px] text-[#646A78]">已表态 · 上滑切下一张</span>
                  <button
                    onClick={() => onOpenGroup(card.groupId)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium active:scale-95"
                  >
                    <Users className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>进审批群</span>
                  </button>
                </div>
              </div>
            )}

            {card.type === 'receipt' && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onResonateReceipt(card.id)}
                  className="h-12 rounded-full bg-[#111318] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform tabular-nums"
                >
                  <Flame className="w-4 h-4" strokeWidth={2} />
                  <span>我也买过 ({card.resonateCount || 412})</span>
                </button>
                <button
                  onClick={() => onOpenDetail(card)}
                  className="h-12 rounded-full bg-white text-[#111318] text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={2} />
                  <span>找平替 / 看神评</span>
                </button>
              </div>
            )}

            {card.type === 'party' && (
              <button
                onClick={onOpenParty}
                className="w-full h-12 rounded-full bg-[#F59E3F] text-[#111318] text-[14px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
              >
                <span>建房开一局</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </button>
            )}
          </div>
        </div>

        {/* Next card subtle peek edge at bottom */}
        {nextCard && (
          <button
            onClick={() => onIndexChange(safeIndex + 1)}
            style={{ backgroundColor: nextCard.surfaceColor }}
            className="mx-5 h-3 rounded-b-[16px] opacity-80 hover:opacity-100 transition-opacity"
            aria-label="下一张卡片"
          />
        )}

        {/* Right vertical pagination dots — outside card content */}
        {cards.length > 1 && (
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-10 bg-white/55 backdrop-blur-xs py-1.5 px-1 rounded-full">
            {cards.map((c, i) => (
              <button
                key={c.id}
                onClick={() => onIndexChange(i)}
                aria-label={`切换到第 ${i + 1} 张卡片`}
                className={`w-1.5 rounded-full transition-all ${
                  i === safeIndex ? 'h-4 bg-[#111318]' : 'h-1.5 bg-[#111318]/25'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
