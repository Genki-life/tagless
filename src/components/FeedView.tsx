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
import { DailyAuditView, AuditLaunchAction, formatTodayDate, loadSavedProgress } from './DailyAuditView';
import { PartyAuditView } from './PartyAuditView';
import { OldBillsTopicView, EDITOR_BILL_TOPICS, BillTopicItem } from './OldBillsTopicView';
import { ALL_PARTY_BOTS, WAITING_PARTY_ROOMS, WaitingPartyRoom } from '../data/partyAuditData';
import { UserAvatar } from './UserAvatar';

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
      return '二选一';
    case 'receipt':
      return '晒账单';
    case 'party':
    default:
      return 'Party';
  }
}

const BILL_BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 1, 3, 1, 1, 2];

type CuratedFeedSlot =
  | { kind: 'audit-today'; id: string }
  | { kind: 'party-room'; id: string; room: WaitingPartyRoom }
  | { kind: 'bill-topic'; id: string; topic: BillTopicItem }
  | { kind: 'card'; id: string; card: FeedCard };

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
  const [auditLaunchAction, setAuditLaunchAction] = useState<AuditLaunchAction | null>(null);
  const [partyAutoJoinRoomId, setPartyAutoJoinRoomId] = useState<string | null>(null);
  const [billAutoOpenTopicId, setBillAutoOpenTopicId] = useState<string | null>(null);

  const todayDate = formatTodayDate();
  const auditProgress = !auditSession ? loadSavedProgress(todayDate) : null;

  const curatedSlots: CuratedFeedSlot[] = (() => {
    if (filter !== 'all') {
      return cards.map((c) => ({ kind: 'card' as const, id: c.id, card: c }));
    }
    const userPublished = cards.filter((c) => c.id.startsWith('user-card-'));
    const wishCard = cards.find((c) => c.id === 'card-wish-headphones') || cards.find((c) => c.type === 'wish');
    const pkCard = cards.find((c) => c.id === 'card-pk-camera') || cards.find((c) => c.type === 'pk');

    const result: CuratedFeedSlot[] = [{ kind: 'audit-today', id: 'slot-audit-today' }];
    userPublished.forEach((c) => result.push({ kind: 'card', id: c.id, card: c }));
    if (wishCard) result.push({ kind: 'card', id: wishCard.id, card: wishCard });
    if (WAITING_PARTY_ROOMS[0]) {
      result.push({ kind: 'party-room', id: `slot-party-${WAITING_PARTY_ROOMS[0].id}`, room: WAITING_PARTY_ROOMS[0] });
    }
    if (pkCard) result.push({ kind: 'card', id: pkCard.id, card: pkCard });
    if (EDITOR_BILL_TOPICS[0]) {
      result.push({ kind: 'bill-topic', id: `slot-bill-${EDITOR_BILL_TOPICS[0].id}`, topic: EDITOR_BILL_TOPICS[0] });
    }
    return result;
  })();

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
      const clampedIdx = Math.max(0, Math.min(activeIndex, Math.max(0, curatedSlots.length - 1)));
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
    if (idx !== activeIndex && idx >= 0 && idx < curatedSlots.length) {
      onIndexChange(idx);
    }
  };

  if (!isImmersiveTab && curatedSlots.length === 0) {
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

      {/* Mode 1: Full-Bleed Immersive 「今日验货」 Retro Boutique Game */}
      {isAuditTab && (
        <div className="absolute inset-0 z-20">
          <DailyAuditView
            savedSession={auditSession}
            launchAction={auditLaunchAction}
            onConsumeLaunchAction={() => setAuditLaunchAction(null)}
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
            autoJoinRoomId={partyAutoJoinRoomId}
            onConsumeAutoJoinRoom={() => setPartyAutoJoinRoomId(null)}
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
            autoOpenTopicId={billAutoOpenTopicId}
            onConsumeAutoOpenTopic={() => setBillAutoOpenTopicId(null)}
          />
        </div>
      )}

      {/* Mode 2: Persistently Mounted Bright White Full-Screen Vertical Snap Feed (Curated 5-Card 「拆签」 Feed!) */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        aria-hidden={isImmersiveTab}
        className={`h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar ${
          isImmersiveTab ? 'invisible pointer-events-none' : 'visible pointer-events-auto'
        }`}
      >
        {curatedSlots.map((slot, idx) => {
          const hasNext = idx < curatedSlots.length - 1;

          // ---- SLOT TYPE A: Card 1 — Synced 「今日验货」 Card with Top-Left Badge ----
          if (slot.kind === 'audit-today') {
            const isAuditDone = Boolean(auditSession);
            const completedCount = isAuditDone
              ? 5
              : auditProgress
              ? auditProgress.results.length
              : 0;

            return (
              <section
                key={slot.id}
                className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
              >
                <div
                  style={{
                    background: 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #EEF1FF 54%, #DCE3FF 100%)',
                  }}
                  className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(17,19,24,0.08)] flex flex-col overflow-hidden"
                >
                  {/* Top-Left 「今日验货」 Pill */}
                  <span className="lumo-glass-pill absolute top-4 left-4 z-20 px-3.5 py-1.5 rounded-full font-display text-[12px] font-bold text-[#0D0E12]">
                    今日验货
                  </span>

                  {/* Upper Stage: z-0 'Challenge' Watermark -> z-10 3D 3/4 CRT Monitor with Live Synced Progress */}
                  <div className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-end pb-6">
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundImage: 'linear-gradient(180deg, rgba(83,88,214,0.28) 0%, rgba(83,88,214,0.04) 100%)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        fontSize: '78px',
                      }}
                      className="pointer-events-none absolute top-[26%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                    >
                      Challenge
                    </div>

                    <div className="relative z-10 flex flex-col items-center">
                      <div className="relative w-[300px] max-w-[90%] animate-sticker-float">
                        {isAuditDone && auditSession && (
                          <div
                            style={{
                              left: '33.2%',
                              bottom: '86.9%',
                              width: '38.5%',
                              transform: 'perspective(360px) rotateY(14deg) rotateX(10deg) skewY(5.2deg) skewX(-7deg)',
                              transformOrigin: 'bottom center',
                            }}
                            className="absolute z-20 overflow-hidden pt-2"
                          >
                            <div className="animate-receipt-print relative drop-shadow-[2px_4px_8px_rgba(32,36,78,0.16)]">
                              <svg viewBox="0 0 120 7" preserveAspectRatio="none" className="block w-full h-[6px] overflow-visible" aria-hidden="true">
                                <path d="M 0 7 L 0 5.5 L 6 1 L 12 5.5 L 18 1 L 24 5.5 L 30 1 L 36 5.5 L 42 1 L 48 5.5 L 54 1 L 60 5.5 L 66 1 L 72 5.5 L 78 1 L 84 5.5 L 90 1 L 96 5.5 L 102 1 L 108 5.5 L 114 1 L 120 5.5 L 120 7 Z" fill="#FFFDF7" />
                              </svg>
                              <div className="relative bg-gradient-to-br from-[#FFFDF8] via-[#FCF9F0] to-[#F5F0E2] border-l border-[#2D3154]/14 border-r-[2.5px] border-r-[#E5DEC9] px-2 pt-1 pb-3 space-y-1 overflow-hidden">
                                <div className="text-center font-display text-[9px] font-black text-[#1A1D33] border-b border-dashed border-[#D8D2C2] pb-0.5 whitespace-nowrap">
                                  今日验货小票
                                </div>
                                <div className="flex items-center justify-between font-mono text-[8px] font-extrabold text-[#5358D6] tabular-nums whitespace-nowrap">
                                  <span>总分</span>
                                  <span>{auditSession.totalPoints} PTS</span>
                                </div>
                                <div className="grid grid-cols-5 gap-0.5">
                                  {auditSession.results.map((r) => {
                                    const dotBg =
                                      r.points >= 85
                                        ? 'bg-[#34A873]'
                                        : r.points >= 45
                                        ? 'bg-[#5358D6]'
                                        : r.points >= 15
                                        ? 'bg-[#F59E0B]'
                                        : 'bg-[#D6D8E2]';
                                    return <span key={r.qIndex} className={`h-1.5 rounded-[2px] ${dotBg}`} />;
                                  })}
                                </div>
                                <div className="text-center text-[7px] font-bold text-[#646880] tabular-nums whitespace-nowrap">
                                  击败 {auditSession.beatPct}% 买手
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        <img
                          src="./stickers/retro-crt-3d.png"
                          alt="复古验货终端"
                          className="w-full h-auto block pointer-events-none select-none drop-shadow-[0_14px_24px_rgba(38,44,102,0.16)]"
                        />

                        {/* Live Perspective-Aligned Screen Typography */}
                        <div
                          style={{
                            left: '14.5%',
                            top: '29%',
                            width: '49%',
                            height: '44%',
                            transform: 'perspective(380px) rotateY(15deg) skewY(5.5deg)',
                          }}
                          className="pointer-events-none absolute flex flex-col items-center justify-center text-center px-1"
                        >
                          <div className="font-mono text-[9px] font-bold tracking-[0.14em] text-[#9AC8FF]/90">
                            {todayDate}
                          </div>
                          {isAuditDone && auditSession ? (
                            <>
                              <div className="font-display text-[17px] font-black text-white drop-shadow-[0_0_8px_rgba(147,197,253,0.45)] leading-tight mt-0.5">
                                今日已验货
                              </div>
                              <div className="font-mono text-[10px] font-bold text-[#86EFAC] mt-0.5 tabular-nums">
                                已入账 {auditSession.totalPoints} PTS
                              </div>
                            </>
                          ) : auditProgress ? (
                            <>
                              <div className="font-display text-[16px] font-black text-white drop-shadow-[0_0_8px_rgba(147,197,253,0.45)] leading-tight mt-0.5">
                                验货进行中
                              </div>
                              <div className="font-mono text-[10px] font-bold text-[#86EFAC] mt-0.5 tabular-nums">
                                已入账 {auditProgress.accScore} PTS
                              </div>
                            </>
                          ) : (
                            <div className="font-display text-[19px] font-black text-white drop-shadow-[0_0_8px_rgba(147,197,253,0.5)] leading-tight mt-0.5">
                              今日验货
                            </div>
                          )}

                          <div className="mt-1.5 flex items-center justify-center gap-1">
                            {[0, 1, 2, 3, 4].map((dotIdx) => (
                              <span
                                key={dotIdx}
                                className={`h-1.5 rounded-full ${
                                  dotIdx < completedCount
                                    ? 'w-1.5 bg-[#4ADE80] shadow-[0_0_6px_rgba(74,222,128,0.8)]'
                                    : !isAuditDone && auditProgress && dotIdx === auditProgress.qIndex
                                    ? 'w-3 bg-[#60A5FA]'
                                    : 'w-1.5 bg-white/30'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div
                        aria-hidden="true"
                        className="w-[172px] h-[14px] rounded-full bg-[#474EC4]/16 blur-[8px] -mt-2"
                      />
                    </div>
                  </div>

                  {/* Bottom Indigo Wave */}
                  <div className="relative shrink-0">
                    <svg viewBox="0 0 360 32" preserveAspectRatio="none" className="block w-full h-[26px] -mb-[1px]" aria-hidden="true">
                      <defs>
                        <linearGradient id="feedAuditWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#4F54D1" />
                          <stop offset="100%" stopColor="#6369E6" />
                        </linearGradient>
                      </defs>
                      <path d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z" fill="#B8C2F8" fillOpacity="0.6" />
                      <path d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z" fill="url(#feedAuditWaveGrad)" />
                    </svg>
                    <div style={{ background: 'linear-gradient(90deg, #4F54D1 0%, #6369E6 100%)' }} className="px-5 pt-2.5 pb-5">
                      <h2 className="font-display text-[19px] font-black text-white tracking-[-0.015em] truncate">
                        每日5题积分战
                      </h2>
                      <p className="mt-1 text-[13px] font-medium text-white/85 tabular-nums truncate">
                        14,208人已参加
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Dual Pill Buttons Synced with Today's Audit State */}
                <div className="mt-3 flex items-center gap-3 shrink-0">
                  {isAuditDone ? (
                    <>
                      <button
                        onClick={() => {
                          setAuditLaunchAction('receipt');
                          onFilterChange('audit');
                        }}
                        className="flex-1 h-[50px] rounded-full bg-[#ECECE8] hover:bg-[#E4E4DF] text-[#2E313B] font-display text-[15px] font-bold active:scale-97 transition-all"
                      >
                        查看战绩
                      </button>
                      <button
                        onClick={() => {
                          setAuditLaunchAction('peer');
                          onFilterChange('audit');
                        }}
                        className="flex-1 h-[50px] rounded-full bg-[#5358D6] hover:bg-[#484DC6] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(83,88,214,0.28)] active:scale-97 transition-all"
                      >
                        寻找同温层
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => hasNext && onIndexChange(idx + 1)}
                        className="flex-1 h-[50px] rounded-full bg-[#ECECE8] hover:bg-[#E4E4DF] text-[#2E313B] font-display text-[15px] font-bold active:scale-97 transition-all"
                      >
                        跳过
                      </button>
                      <button
                        onClick={() => {
                          setAuditLaunchAction('play');
                          onFilterChange('audit');
                        }}
                        className="flex-1 h-[50px] rounded-full bg-[#5358D6] hover:bg-[#484DC6] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(83,88,214,0.28)] active:scale-97 transition-all"
                      >
                        {auditProgress ? '继续验货' : '开始验货'}
                      </button>
                    </>
                  )}
                </div>
              </section>
            );
          }

          // ---- SLOT TYPE B: Card 3 — Copy of 「Party」 Tab's 2nd Card (Waiting Room #8429) with Top-Left Party Pill ----
          if (slot.kind === 'party-room') {
            const room = slot.room;
            const roomBots = room.botIds
              .map((id) => ALL_PARTY_BOTS.find((b) => b.id === id))
              .filter((b): b is (typeof ALL_PARTY_BOTS)[number] => Boolean(b));
            const openSlots = Math.max(0, room.maxSeats - roomBots.length);

            return (
              <section
                key={slot.id}
                className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
              >
                <div
                  style={{
                    background: 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #FFF4EC 52%, #FFE5D6 100%)',
                  }}
                  className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(125,72,56,0.08)] flex flex-col overflow-hidden"
                >
                  {/* Top-Left 「Party」 Pill + Top-Right Occupancy */}
                  <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-4 shrink-0">
                    <span className="lumo-glass-pill px-3.5 py-1.5 rounded-full font-display text-[12px] font-bold text-[#0D0E12]">
                      Party
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EC876B]/14 text-[#C2593E] text-[11px] font-extrabold tabular-nums">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#34A873] animate-pulse" />
                      <span>等待中 · {roomBots.length}/{room.maxSeats} 人</span>
                    </span>
                  </div>

                  {/* Upper Stage: Watermark + Seated Player Avatars + Core Mode/Duration */}
                  <div className="relative flex-1 w-full overflow-hidden flex flex-col px-5 pb-3">
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundImage: 'linear-gradient(180deg, rgba(240,148,122,0.26) 0%, rgba(240,148,122,0.04) 100%)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        fontSize: '100px',
                      }}
                      className="pointer-events-none absolute top-[12%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                    >
                      {room.watermark}
                    </div>

                    <div className="relative z-10 flex-1 flex flex-col justify-center gap-7 pt-3">
                      <div className="flex items-start justify-center gap-3.5">
                        {roomBots.map((bot) => {
                          const isHost = bot.id === room.hostBotId;
                          return (
                            <div key={bot.id} className="flex flex-col items-center gap-1.5 w-[64px]">
                              <div className="relative">
                                <UserAvatar
                                  seed={bot.avatarSeed}
                                  alt={bot.name}
                                  className="w-14 h-14 ring-[2.5px] ring-white shadow-[0_8px_18px_rgba(145,86,66,0.16)]"
                                />
                                {isHost && (
                                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-full bg-[#EC876B] text-white text-[9px] font-extrabold shadow-xs whitespace-nowrap">
                                    房主
                                  </span>
                                )}
                                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#34A873] ring-2 ring-white" />
                              </div>
                              <span className="text-[11.5px] font-bold text-[#3C2B25] truncate max-w-full">
                                {bot.name}
                              </span>
                            </div>
                          );
                        })}

                        {Array.from({ length: openSlots }).map((_, slotIdx) => (
                          <div key={`open-${slotIdx}`} className="flex flex-col items-center gap-1.5 w-[64px]">
                            <div className="w-14 h-14 rounded-full border-[1.8px] border-dashed border-[#EC876B]/45 bg-white/40 flex items-center justify-center text-[#C86C52] font-display text-[18px] font-bold">
                              +
                            </div>
                            <span className="text-[11px] font-semibold text-[#9C7D72]">空位</span>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 divide-x divide-[#EC876B]/18 border-y border-[#EC876B]/15 py-3.5 text-center">
                        <div className="px-2">
                          <div className="font-display text-[21px] font-black text-[#2F211C] tracking-tight">
                            {room.modeLabel}
                          </div>
                        </div>
                        <div className="px-2">
                          <div className="font-display text-[21px] font-black text-[#D46548] tabular-nums">
                            {room.durationLabel}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Pastel Peach Wave */}
                  <div className="relative shrink-0">
                    <svg viewBox="0 0 360 32" preserveAspectRatio="none" className="block w-full h-[26px] -mb-[1px]" aria-hidden="true">
                      <defs>
                        <linearGradient id="feedPartyWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#EC876B" />
                          <stop offset="100%" stopColor="#F5A187" />
                        </linearGradient>
                      </defs>
                      <path d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z" fill="#FAD0C2" fillOpacity="0.65" />
                      <path d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z" fill="url(#feedPartyWaveGrad)" />
                    </svg>
                    <div style={{ background: 'linear-gradient(90deg, #EC876B 0%, #F5A187 100%)' }} className="px-5 pt-2.5 pb-5">
                      <h2 className="font-display text-[19px] font-black text-white tracking-[-0.015em] truncate">
                        {room.title}
                      </h2>
                      <p className="mt-1 text-[13px] font-medium text-white/90 truncate">{room.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Single Primary Button: 加入游戏 */}
                <div className="mt-3 shrink-0">
                  <button
                    onClick={() => {
                      setPartyAutoJoinRoomId(room.id);
                      onFilterChange('party');
                    }}
                    className="w-full h-[50px] rounded-full bg-[#F08A6E] hover:bg-[#E67E61] text-white font-display text-[15px] font-extrabold shadow-[0_10px_22px_rgba(240,138,110,0.3)] active:scale-97 transition-all"
                  >
                    加入游戏
                  </button>
                </div>
              </section>
            );
          }

          // ---- SLOT TYPE C: Card 5 — Copy of 「晒账单」 Tab's 1st Card with Top-Left 晒账单 Pill ----
          if (slot.kind === 'bill-topic') {
            const topic = slot.topic;
            const openBillTopicDetail = () => {
              setBillAutoOpenTopicId(topic.id);
              onFilterChange('receipt');
            };

            return (
              <section
                key={slot.id}
                className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
              >
                <div
                  style={{
                    background: 'radial-gradient(circle at 50% 34%, #FFFDF7 0%, #FFF4D9 52%, #FBE4B0 100%)',
                  }}
                  className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(148,96,24,0.10)] flex flex-col overflow-hidden"
                >
                  {/* Top-Left 「晒账单」 Pill */}
                  <span className="lumo-glass-pill absolute top-4 left-4 z-20 px-3.5 py-1.5 rounded-full font-display text-[12px] font-bold text-[#0D0E12]">
                    晒账单
                  </span>

                  {/* Upper Stage (Clickable Hotzone) */}
                  <div
                    onClick={openBillTopicDetail}
                    className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center px-4 pt-5 pb-2 cursor-pointer"
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundImage: 'linear-gradient(180deg, rgba(206, 142, 54, 0.44) 0%, rgba(206, 142, 54, 0.08) 100%)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        fontSize: '104px',
                      }}
                      className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                    >
                      Bills
                    </div>

                    <div className="relative z-10 w-full max-w-[306px] mt-9 animate-sticker-float">
                      <div className="relative -rotate-[2.5deg] rounded-[18px] bg-[#FCF9F1] border border-white/95 shadow-[0_16px_32px_rgba(145,94,24,0.14)] px-5 pt-4 pb-3.5 text-center overflow-hidden">
                        <span aria-hidden="true" className="pointer-events-none absolute -left-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner" />
                        <span aria-hidden="true" className="pointer-events-none absolute -right-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner" />
                        <div className="h-[92px] flex items-center justify-center">
                          <img
                            src={topic.itemImage}
                            alt={topic.itemName}
                            className="max-h-[88px] max-w-[136px] w-auto h-auto object-contain select-none pointer-events-none drop-shadow-[0_6px_12px_rgba(120,82,30,0.16)]"
                          />
                        </div>
                        <h3 className="mt-2.5 font-display text-[17.5px] font-black text-[#1B1814] leading-snug tracking-[-0.015em] tabular-nums">
                          {topic.itemName} · <span className="text-[#C97C1E]">{topic.itemPrice}</span>
                        </h3>
                        <p className="mt-1 text-[12px] font-medium text-[#7A7062] leading-snug">
                          {topic.itemRoast}
                        </p>
                        <div className="mt-3.5 pt-3 border-t border-dashed border-[#D8CBB8]">
                          <div aria-hidden="true" className="mx-auto w-[62%] h-[17px] flex items-stretch justify-between gap-[1.5px] opacity-40">
                            {BILL_BARCODE_WIDTHS.map((w, i) => (
                              <span key={i} className="bg-[#7D6B55] rounded-[0.5px]" style={{ flex: w }} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Amber Wave + Circular Arrow Button */}
                  <div className="relative shrink-0">
                    <svg viewBox="0 0 360 32" preserveAspectRatio="none" className="block w-full h-[28px] -mb-[1px]" aria-hidden="true">
                      <defs>
                        <linearGradient id="feedBillWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#D98D32" />
                          <stop offset="100%" stopColor="#CC8026" />
                        </linearGradient>
                      </defs>
                      <path d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z" fill="#F0CD92" fillOpacity="0.72" />
                      <path d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z" fill="url(#feedBillWaveGrad)" />
                    </svg>
                    <div style={{ background: 'linear-gradient(90deg, #D98D32 0%, #CC8026 100%)' }} className="relative px-5 pt-2.5 pb-5">
                      <div className="flex items-center justify-between gap-3">
                        <div onClick={openBillTopicDetail} className="min-w-0 flex-1 cursor-pointer">
                          <h2 className="font-display text-[17.5px] font-black text-white tracking-[-0.015em] leading-snug truncate">
                            {topic.topicTitle}
                          </h2>
                          <p className="mt-1 text-[13px] font-medium text-white/88 tabular-nums truncate">
                            {topic.participantsText}
                          </p>
                        </div>
                        <button
                          onClick={openBillTopicDetail}
                          aria-label="查看晒账单话题详情"
                          style={{ color: '#CC8026' }}
                          className="shrink-0 w-11 h-11 rounded-full bg-white shadow-[0_10px_24px_rgba(17,19,24,0.16)] flex items-center justify-center active:scale-92 transition-transform"
                        >
                          <ArrowUpRight className="w-5 h-5" strokeWidth={2.4} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Primary Button: 晒账单 */}
                <div className="mt-3 shrink-0">
                  <button
                    onClick={() => onOpenReceiptPublisher(topic.topicTag)}
                    className="w-full h-[50px] rounded-full bg-[#D98D32] hover:bg-[#CB8026] text-white font-display text-[15.5px] font-extrabold shadow-[0_10px_22px_rgba(217,141,50,0.3)] active:scale-97 transition-all"
                  >
                    晒账单
                  </button>
                </div>
              </section>
            );
          }

          // ---- SLOT TYPE D: Standard FeedCard (Card 2 心愿单 & Card 4 二选一 & User-Published Cards) ----
          const card = slot.card;
          const theme = getCardWaveTheme(card);
          const totalVotes = card.buyVotes + card.skipVotes;
          const buyPct = totalVotes > 0 ? Math.round((card.buyVotes / totalVotes) * 100) : 50;
          const skipPct = 100 - buyPct;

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
