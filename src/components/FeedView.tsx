import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Compass,
  Scissors,
  ArrowUpRight,
  Share2,
  Bookmark,
} from 'lucide-react';
import { FeedCard, FeedFilter, RarityResult } from '../types';
import { AuditMatchPeer, AuditSessionResult } from '../data/dailyAuditData';
import { getCardWaveTheme } from '../utils/cardTheme';
import { StickerArt } from './StickerArt';
import { DecisionButtonGroup } from './DecisionButtonGroup';
import { DailyAuditView } from './DailyAuditView';
import { PartyAuditView } from './PartyAuditView';
import { OldBillsTopicView } from './OldBillsTopicView';

interface FeedViewProps {
  cards: FeedCard[];
  filter: FeedFilter;
  onFilterChange: (f: FeedFilter) => void;
  activeIndex: number;
  onIndexChange: (idx: number) => void;
  diveResult: RarityResult | null;
  auditSession: AuditSessionResult | null;
  isAuditPlaying: boolean;
  onCompleteAuditSession: (session: AuditSessionResult) => void;
  onResetAuditSession: () => void;
  onNominateAuditAnswer: (qIndex: number, answerText: string) => void;
  onAuditGameActiveChange: (active: boolean) => void;
  onChatWithAuditPeer: (peer: AuditMatchPeer, icebreaker: string) => void;
  onAddFriendFromParty: (player: {
    name: string;
    avatarSeed: string;
    highlightTag: string;
    score: number;
    roomCode: string;
  }) => void;
  myName: string;
  myAvatarSeed: string;
  onToast: (msg: string) => void;
  onOpenDiveDrawer: () => void;
  onOpenScorecard: () => void;
  onOpenDiveMatches: () => void;
  onOpenDetail: (card: FeedCard) => void;
  onVote: (cardId: string, vote: 'buy' | 'skip') => void;
  onResonateReceipt: (cardId: string) => void;
  onOpenGroup: (groupId?: string) => void;
  onOpenParty: () => void;
  onOpenReceiptPublisher: (topicTag: string) => void;
  onCallEmergency: (card: FeedCard) => void;
  onQuickChatAuthor: (card: FeedCard) => void;
}

const TABS: { key: FeedFilter; label: string }[] = [
  { key: 'all', label: '拆签' },
  { key: 'audit', label: '今日验货' },
  { key: 'party', label: 'Party' },
  { key: 'receipt', label: '晒账单' },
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
  auditSession,
  isAuditPlaying,
  onCompleteAuditSession,
  onResetAuditSession,
  onNominateAuditAnswer,
  onAuditGameActiveChange,
  onChatWithAuditPeer,
  onAddFriendFromParty,
  myName,
  myAvatarSeed,
  onToast,
  onOpenDiveDrawer,
  onOpenScorecard,
  onOpenDiveMatches,
  onOpenDetail,
  onVote,
  onResonateReceipt,
  onOpenParty,
  onOpenReceiptPublisher,
  onQuickChatAuthor,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const ignoringScrollRef = useRef(false);
  const [animatingAction, setAnimatingAction] = useState<{ cardId: string; kind: 'tear' | 'stamp'; key: number } | null>(
    null
  );

  const triggerVote = (cardId: string, vote: 'buy' | 'skip') => {
    setAnimatingAction({ cardId, kind: vote === 'buy' ? 'stamp' : 'tear', key: Date.now() });
    onVote(cardId, vote);
  };

  const isAuditTab = filter === 'audit';
  const isPartyTab = filter === 'party';
  const isReceiptTopicTab = filter === 'receipt';
  const isImmersiveTab = isAuditTab || isPartyTab || isReceiptTopicTab;
  const showRecallPill = filter === 'all' && activeIndex > 0 && !diveResult;
  const prevFilterRef = useRef<FeedFilter>(filter);

  // Synchronously set exact scroll position before first paint on mount or filter change (zero flash / zero auto-slide!)
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el || isImmersiveTab) {
      prevFilterRef.current = filter;
      mountedRef.current = true;
      return;
    }
    const filterChanged = prevFilterRef.current !== filter;
    prevFilterRef.current = filter;

    if (!mountedRef.current || filterChanged) {
      const clampedIdx = Math.max(0, Math.min(activeIndex, Math.max(0, cards.length - 1)));
      const targetTop = clampedIdx * el.clientHeight;
      ignoringScrollRef.current = true;
      el.scrollTop = targetTop;
      const tid = window.setTimeout(() => {
        ignoringScrollRef.current = false;
        mountedRef.current = true;
      }, 60);
      return () => window.clearTimeout(tid);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, isImmersiveTab]);

  // Smooth scroll ONLY for intentional same-tab programmatic navigation (e.g. 下一条 / 回到今日深潜)
  useEffect(() => {
    if (!mountedRef.current || isImmersiveTab || ignoringScrollRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;
    const targetTop = activeIndex * el.clientHeight;
    if (Math.abs(el.scrollTop - targetTop) > 12) {
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [activeIndex, isImmersiveTab]);

  const handleScroll = () => {
    if (ignoringScrollRef.current || isImmersiveTab) return;
    const el = scrollerRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex && idx >= 0 && idx < cards.length) {
      onIndexChange(idx);
    }
  };

  if (!isImmersiveTab && cards.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center bg-[#FAFAFC] text-[#0D0E12]">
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
    <div className="flex-1 relative overflow-hidden select-none bg-[#FAFAFC]">
      {/* Top Floating 6-Tab Bar (z-50; smoothly slides up & hides during active audit/party gameplay) */}
      <div
        className={`absolute top-[40px] sm:top-[44px] left-0 right-0 z-50 px-3.5 flex items-center justify-between gap-1.5 transition-all duration-300 ${
          isImmersiveTab && isAuditPlaying ? '-translate-y-24 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
        }`}
      >
        <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 -my-1 px-0.5">
          {TABS.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  onFilterChange(t.key);
                  onIndexChange(0);
                }}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-[12.5px] font-display font-semibold transition-all active:scale-95 ${
                  active
                    ? 'bg-[#0D0E12] text-white shadow-[0_4px_12px_rgba(13,14,18,0.16)]'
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

      {/* Mode 1: Full-Bleed Immersive 「验货」 Retro Boutique Game */}
      {isAuditTab && (
        <div className="absolute inset-0 z-20">
          <DailyAuditView
            savedSession={auditSession}
            onCompleteSession={onCompleteAuditSession}
            onResetSession={onResetAuditSession}
            onNominateAnswer={onNominateAuditAnswer}
            onGameActiveChange={onAuditGameActiveChange}
            onSwitchToCommunity={() => {
              onFilterChange('all');
              onIndexChange(0);
            }}
            onChatWithPeer={onChatWithAuditPeer}
            onToast={onToast}
          />
        </div>
      )}

      {/* Mode 1.5: Full-Bleed Immersive 「Party」 After-Hours Buyer Appraisal Club */}
      {isPartyTab && (
        <div className="absolute inset-0 z-20">
          <PartyAuditView
            myName={myName}
            myAvatarSeed={myAvatarSeed}
            onGameActiveChange={onAuditGameActiveChange}
            onAddFriendFromParty={onAddFriendFromParty}
            onToast={onToast}
          />
        </div>
      )}

      {/* Mode 1.8: 「晒账单」 Editor-Initiated Topic Discussion Cards */}
      {isReceiptTopicTab && (
        <div className={`absolute inset-0 ${isAuditPlaying ? 'z-[55]' : 'z-20'}`}>
          <OldBillsTopicView
            onOpenReceiptPublisher={onOpenReceiptPublisher}
            onDetailOpenChange={onAuditGameActiveChange}
          />
        </div>
      )}

      {/* Mode 2: Persistently Mounted Bright White Full-Screen Vertical Snap Feed (Never unmounted across sub-tabs!) */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        aria-hidden={isImmersiveTab}
        className={`h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar ${
          isImmersiveTab ? 'invisible pointer-events-none' : 'visible pointer-events-auto'
        }`}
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
              : card.type === 'pk'
              ? `${Math.max(12, totalVotes)}人正在PK`
              : card.type === 'receipt'
              ? `¥${(card.price || 1200).toLocaleString()} · ${card.resonateCount || 412}人踩坑`
              : card.type === 'party'
              ? '4位房号 · 30秒接龙'
              : `¥${(card.price || 0).toLocaleString()} · ${Math.max(12, totalVotes)}人审批中`;

          const pkShortLabelA = card.optionA
            ? `${card.optionA.name.includes('富士') ? '买二手' : card.optionA.name.slice(0, 4)} ¥${card.optionA.price.toLocaleString()}`
            : '';
          const pkShortLabelB = card.optionB
            ? `${card.optionB.name.includes('租') ? '租周末' : card.optionB.name.slice(0, 4)} ¥${card.optionB.price.toLocaleString()}`
            : '';

          return (
            <section
              key={card.id}
              className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
            >
              {/* Minimalist Lumo Botanical Studio Card */}
              <div
                style={{ background: theme.skyRadial }}
                className={`relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(17,19,24,0.08)] flex flex-col overflow-hidden transition-transform ${
                  animatingAction?.cardId === card.id && animatingAction.kind === 'tear' ? 'animate-tear-rip' : ''
                }`}
              >
                {/* Upper Stage: Strictly 3-Layer Z-Axis Absolute Layering (z-0 Watermark -> z-10 Enlarged Overlapping Product -> z-20 Floating Pills) */}
                <div className="relative flex-1 w-full overflow-hidden">
                  {/* Layer 1 (z-0): Giant Edge-Bleeding Vertical-Gradient Watermark (Positioned at 25% so product solidly overlaps 50%+!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundImage: theme.watermarkGradient,
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                      fontSize: theme.watermarkSize,
                    }}
                    className="pointer-events-none absolute top-[25%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                  >
                    {theme.watermark}
                  </div>

                  {/* Layer 3 (z-20): Floating Metadata Pills (Absolute, zero flow height!) */}
                  <span className="lumo-glass-pill absolute top-4 left-4 z-20 px-3.5 py-1.5 rounded-full font-display text-[12px] font-bold text-[#0D0E12]">
                    {getShortPillLabel(card)}
                  </span>

                  <button
                    onClick={() => onQuickChatAuthor(card)}
                    aria-label="分享或联系"
                    className="lumo-glass-pill absolute top-4 right-4 z-20 w-9 h-9 rounded-full text-[#0D0E12] flex items-center justify-center active:scale-95 transition-transform"
                  >
                    {card.type === 'wish' || card.type === 'pk' ? (
                      <Bookmark className="w-4 h-4" strokeWidth={2} />
                    ) : (
                      <Share2 className="w-4 h-4" strokeWidth={2} />
                    )}
                  </button>

                  {/* Layer 2 (z-10): Enlarged 80-85% Single Hero Product (PK lifts slightly to overlap Optics & leave clean room for horizontal A|B bar) */}
                  <div
                    onClick={handlePrimaryAction}
                    className={`absolute inset-x-0 top-[56px] z-10 flex flex-col items-center justify-end px-3 cursor-pointer ${
                      card.type === 'pk' ? 'bottom-[60px]' : 'bottom-[16px]'
                    }`}
                  >
                    {card.type === 'dive' && diveResult ? (
                      <div className="text-center space-y-2 lumo-glass-pill rounded-[24px] px-7 py-5 mb-12">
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
                    ) : (
                      <StickerArt card={card} compact={false} />
                    )}
                  </div>

                  {/* PK Unified Horizontal A | B Comparison Pill (z-20, nestled cleanly between camera and green wave!) */}
                  {card.type === 'pk' && card.optionA && card.optionB && (
                    <div className="pointer-events-none absolute bottom-[14px] left-1/2 -translate-x-1/2 z-20 w-[90%] rounded-full bg-white/90 backdrop-blur-md border border-white/60 shadow-sm px-2.5 py-1.5 grid grid-cols-2 items-center">
                      <div className="flex items-center justify-center gap-1.5 pr-2 border-r border-black/[0.08] min-w-0">
                        <span className="w-5 h-5 rounded-full bg-[#DCF3E6] text-[#1E7A50] font-display text-[11px] font-bold flex items-center justify-center shrink-0">
                          A
                        </span>
                        <span className="font-display text-[12px] font-bold text-[#0D0E12] truncate tabular-nums">
                          {pkShortLabelA}
                        </span>
                      </div>

                      <div className="flex items-center justify-center gap-1.5 pl-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-[#DCF3E6] text-[#1E7A50] font-display text-[11px] font-bold flex items-center justify-center shrink-0">
                          B
                        </span>
                        <span className="font-display text-[12px] font-bold text-[#0D0E12] truncate tabular-nums">
                          {pkShortLabelB}
                        </span>
                      </div>
                    </div>
                  )}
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
                    className="relative px-5 pt-5 pb-6 text-white space-y-2.5"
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

              {/* Plan B: Reusable Equal-Weight / Theme-Tinted Decision Button Group */}
              {card.type === 'dive' && (
                <DecisionButtonGroup
                  theme={theme}
                  variant="primary-secondary"
                  leftLabel="跳过"
                  rightLabel={diveResult ? '看战绩' : '去下潜'}
                  onLeftClick={() => hasNext && onIndexChange(idx + 1)}
                  onRightClick={() => (diveResult ? onOpenDiveMatches() : onOpenDiveDrawer())}
                />
              )}

              {card.type === 'wish' && (
                <DecisionButtonGroup
                  theme={theme}
                  variant="equal"
                  leftLabel="拆"
                  rightLabel="准"
                  selectedSide={
                    card.userVote === 'skip' ? 'left' : card.userVote === 'buy' ? 'right' : null
                  }
                  onLeftClick={() => triggerVote(card.id, 'skip')}
                  onRightClick={() => triggerVote(card.id, 'buy')}
                />
              )}

              {card.type === 'pk' && (
                <DecisionButtonGroup
                  theme={theme}
                  variant="equal"
                  leftLabel="选 A"
                  rightLabel="选 B"
                  selectedSide={
                    card.userVote === 'buy' ? 'left' : card.userVote === 'skip' ? 'right' : null
                  }
                  onLeftClick={() => triggerVote(card.id, 'buy')}
                  onRightClick={() => triggerVote(card.id, 'skip')}
                />
              )}

              {card.type === 'receipt' && (
                <DecisionButtonGroup
                  theme={theme}
                  variant="primary-secondary"
                  leftLabel="下一条"
                  rightLabel="同款踩坑"
                  onLeftClick={() => hasNext && onIndexChange(idx + 1)}
                  onRightClick={() => onResonateReceipt(card.id)}
                />
              )}

              {card.type === 'party' && (
                <DecisionButtonGroup
                  theme={theme}
                  variant="primary-secondary"
                  leftLabel="回顶部"
                  rightLabel="开房"
                  onLeftClick={() => onIndexChange(0)}
                  onRightClick={onOpenParty}
                />
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
