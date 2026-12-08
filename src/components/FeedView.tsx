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
  ChevronRight,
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
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#F7F8FA]">
        <p className="text-[14px] text-[#646A78]">该筛选下暂无卡片</p>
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
  const showRecallPill = filter === 'all' && safeIndex > 0 && !diveResult;

  return (
    <div
      className="flex-1 flex flex-col px-4 pt-1.5 pb-[92px] relative overflow-hidden select-none bg-[#F7F8FA]"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Minimalist Top Header — Right side blank per v3.0 */}
      <div className="flex items-center gap-2.5 h-11 relative z-20 px-1">
        <button
          onClick={() => setDropdownOpen((v) => !v)}
          className="flex items-center gap-1 text-[22px] font-semibold tracking-[-0.025em] text-[#111318] active:opacity-70"
        >
          <span>{FILTER_LABELS[filter]}</span>
          <ChevronDown className={`w-5 h-5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} strokeWidth={2} />
        </button>

        {showRecallPill && (
          <button
            onClick={() => onIndexChange(0)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#111318] text-[12px] font-medium border border-[#E5E7EE] shadow-xs active:scale-95 transition-transform"
          >
            <Compass className="w-3.5 h-3.5 text-[#111318]" strokeWidth={2} />
            <span>今日一题待下潜</span>
          </button>
        )}

        {/* Crumbl-style frosted popover menu */}
        {dropdownOpen && (
          <div className="absolute left-0 top-12 w-48 bg-white/95 backdrop-blur-xl rounded-[22px] shadow-[0_18px_42px_rgba(17,19,24,0.14)] border border-black/6 p-1.5 z-40">
            {(Object.keys(FILTER_LABELS) as FeedFilter[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  onFilterChange(key);
                  onIndexChange(0);
                  setDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-[14px] text-[13px] font-medium text-left transition-colors ${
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

      {/* Main Active Card — Crumbl-inspired crisp white framed editorial card with dedicated visual stage */}
      <div className="flex-1 relative mt-1 flex flex-col">
        <div
          key={card.id}
          className={`flex-1 rounded-[30px] p-3.5 flex flex-col justify-between relative overflow-hidden transition-all duration-300 border ${
            isDarkCard
              ? 'bg-[#111318] border-white/10 text-white shadow-[0_18px_40px_rgba(17,19,24,0.22)]'
              : 'bg-white border-[#EAECEF] text-[#111318] shadow-[0_12px_34px_rgba(17,19,24,0.06)]'
          }`}
        >
          {/* Inner Tinted Visual Stage (Top 56%) */}
          <div
            onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
            style={{ backgroundColor: isDarkCard ? '#191C24' : card.surfaceColor }}
            className="flex-1 rounded-[22px] p-3.5 flex flex-col justify-between relative overflow-hidden cursor-pointer"
          >
            {/* Top-left Status Pill */}
            <div className="flex items-center justify-between z-10">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                  isDarkCard
                    ? 'bg-white/12 text-white'
                    : 'bg-white/90 text-[#111318] shadow-[0_2px_8px_rgba(17,19,24,0.04)]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#F59E3F]" />
                <span className="tabular-nums">{card.statusLabel}</span>
              </div>
              {card.settlement && (
                <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                  {card.settlement.label}
                </span>
              )}
            </div>

            {/* Center Visual Subject */}
            <div className="flex-1 flex flex-col items-center justify-center my-1">
              {card.type === 'dive' && diveResult ? (
                <div className="w-full bg-white rounded-[20px] p-4 text-left shadow-[0_8px_24px_rgba(17,19,24,0.06)] border border-black/5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#111318] text-white text-[11px] font-semibold tabular-nums">
                      {diveResult.percentileText}
                    </span>
                    <span className="text-[11px] font-medium text-[#646A78]">{diveResult.label}</span>
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span className="text-[30px] font-semibold tracking-[-0.03em] text-[#111318] tabular-nums leading-none">
                      {diveResult.depthMeters.toLocaleString()}m
                    </span>
                    <span className="text-[14px] font-semibold text-[#111318]/75">{diveResult.rankTitle}</span>
                  </div>
                  <p className="mt-2 text-[12px] leading-[1.55] text-[#646A78]">{diveResult.quip}</p>
                  <div className="mt-2.5 pt-2.5 border-t border-[#F0F1F5] flex items-center justify-between text-[11px]">
                    <span className="text-[#646A78]">解法：{diveResult.answerText}</span>
                    <span className="font-semibold text-[#111318] tabular-nums">+{diveResult.points} 清醒值</span>
                  </div>
                </div>
              ) : (
                <StickerArt card={card} />
              )}

              {/* PK Compact Comparison Row */}
              {card.type === 'pk' && card.optionA && card.optionB && (
                <div className="w-full grid grid-cols-2 gap-2 mt-1">
                  <div className="bg-white/95 rounded-[14px] p-2.5 text-left border border-black/5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#111318] text-white">A</span>
                      <span className="text-[12px] font-semibold tabular-nums">¥{card.optionA.price.toLocaleString()}</span>
                    </div>
                    <div className="text-[12px] font-semibold text-[#111318] mt-1 line-clamp-1">{card.optionA.name}</div>
                  </div>
                  <div className="bg-white/95 rounded-[14px] p-2.5 text-left border border-black/5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F59E3F] text-[#111318]">B</span>
                      <span className="text-[12px] font-semibold tabular-nums">¥{card.optionB.price.toLocaleString()}</span>
                    </div>
                    <div className="text-[12px] font-semibold text-[#111318] mt-1 line-clamp-1">{card.optionB.name}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Crisp White Editorial Decision Footer */}
          <div className="pt-3.5 px-1.5 pb-1 space-y-3">
            {/* Byline + Avatars + Title */}
            <div
              onClick={() => (card.type === 'party' ? onOpenParty() : onOpenDetail(card))}
              className="cursor-pointer text-left"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center -space-x-1.5">
                    {card.avatars.slice(0, 4).map((av, idx) => (
                      <div
                        key={`${av.char}-${idx}`}
                        style={{ backgroundColor: av.bg, color: av.text }}
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold ring-2 ${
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
                  <span className={`text-[11px] font-medium ${isDarkCard ? 'text-white/60' : 'text-[#646A78]'}`}>
                    由 @{card.author} 发起
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${
                    isDarkCard ? 'text-white/60' : 'text-[#646A78]'
                  }`}
                >
                  <span>详情</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <h2
                className={`text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] ${
                  isDarkCard ? 'text-white' : 'text-[#111318]'
                }`}
              >
                {card.title}
              </h2>
              <p
                className={`text-[13px] leading-[1.45] mt-1 line-clamp-1 ${
                  isDarkCard ? 'text-white/65' : 'text-[#646A78]'
                }`}
              >
                {card.subtitle}
              </p>
            </div>

            {/* Action Area */}
            {card.type === 'dive' && !diveResult && (
              <button
                onClick={onOpenDiveDrawer}
                className="w-full h-12 rounded-full bg-[#111318] text-white text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4" strokeWidth={2} />
                <span>交出我的解法（今日仅 1 次）</span>
              </button>
            )}

            {card.type === 'dive' && diveResult && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={onOpenScorecard}
                  className="h-11 rounded-full bg-[#111318] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98]"
                >
                  <Share2 className="w-4 h-4" strokeWidth={2} />
                  <span>晒零剧透战绩卡</span>
                </button>
                <button
                  onClick={onOpenDiveMatches}
                  className="h-11 rounded-full bg-[#F4F5F8] text-[#111318] text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98]"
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
                  className="h-12 rounded-full bg-[#F4F5F8] text-[#111318] text-[14px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform border border-black/5"
                >
                  <Ban className="w-4 h-4" strokeWidth={2} />
                  <span>{card.type === 'pk' ? '选 B 先租防灰' : '劝退'}</span>
                </button>
              </div>
            )}

            {/* Vote-in-place state (投票不秒切) */}
            {(card.type === 'wish' || card.type === 'pk') && card.userVote && (
              <div className="bg-[#F7F8FA] rounded-[18px] p-3 space-y-2 border border-[#EAECEF]">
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
                  className="h-12 rounded-full bg-[#111318] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] tabular-nums"
                >
                  <Flame className="w-4 h-4" strokeWidth={2} />
                  <span>我也买过 ({card.resonateCount || 412})</span>
                </button>
                <button
                  onClick={() => onOpenDetail(card)}
                  className="h-12 rounded-full bg-[#F4F5F8] text-[#111318] text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] border border-black/5"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={2} />
                  <span>找平替 / 看神评</span>
                </button>
              </div>
            )}

            {card.type === 'party' && (
              <button
                onClick={onOpenParty}
                className="w-full h-12 rounded-full bg-[#F59E3F] text-[#111318] text-[14px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                <span>建房开一局</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </button>
            )}
          </div>
        </div>

        {/* Next card peek stack edge */}
        {nextCard && (
          <button
            onClick={() => onIndexChange(safeIndex + 1)}
            className="mx-6 h-2.5 rounded-b-[14px] bg-white border-x border-b border-[#E5E7EE] opacity-85 hover:opacity-100 transition-opacity"
            aria-label="下一张卡片"
          />
        )}

        {/* Hairline Vertical Swipe Progress on Right Margin */}
        {cards.length > 1 && (
          <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 z-10">
            {cards.map((c, i) => (
              <button
                key={c.id}
                onClick={() => onIndexChange(i)}
                aria-label={`切换到第 ${i + 1} 张卡片`}
                className={`w-1 rounded-full transition-all ${
                  i === safeIndex ? 'h-5 bg-[#111318]' : 'h-1.5 bg-[#111318]/20'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
