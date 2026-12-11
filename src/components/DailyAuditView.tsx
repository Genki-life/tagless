import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  GripVertical,
  RotateCcw,
  Share2,
  Users,
  X,
  CornerDownLeft,
  RefreshCw,
  MessageCircle,
} from 'lucide-react';
import { AuditGuideModal } from './AuditGuideModal';
import { PastAuditDetailModal } from './PastAuditDetailModal';
import { UserAvatar } from './UserAvatar';
import {
  AuditMatchPeer,
  AuditQuestionResult,
  AuditSessionResult,
  buildZeroSpoilerReceiptEmoji,
  getAuditPeers,
  getAuditRank,
  matchQ5ShoeBrand,
  PAST_AUDIT_ISSUES,
  PastAuditIssue,
  Q1_INITIAL_SHUFFLED,
  Q1Item,
  scoreQ1,
  scoreQ2,
  scoreQ3,
  scoreQ4,
} from '../data/dailyAuditData';

interface DailyAuditViewProps {
  savedSession: AuditSessionResult | null;
  onCompleteSession: (session: AuditSessionResult) => void;
  onResetSession: () => void;
  onNominateAnswer: (qIndex: number, answerText: string) => void;
  onGameActiveChange: (isFullscreenPlaying: boolean) => void;
  onSwitchToCommunity: () => void;
  onChatWithPeer: (peer: AuditMatchPeer, icebreaker: string) => void;
  onToast: (msg: string) => void;
}

type Stage = 'idle' | 'playing' | 'feedback' | 'summary';

function getRankEmoji(rankTitle: string): string {
  if (rankTitle.includes('价格屠夫')) return '🔪';
  if (rankTitle.includes('深海挑货官')) return '🦞';
  if (rankTitle.includes('人间清醒')) return '🧊';
  return '🐟';
}

const Q_TIME_LIMITS = [20, 15, 25, 25, 30];

const AUDIT_PROGRESS_STORAGE_KEY = 'tagless_audit_progress_v1';
const AUDIT_PEER_MATCH_STORAGE_KEY = 'tagless_audit_peer_match_v2';
const MAX_DAILY_PEER_REFRESHES = 3;
const PEERS_PER_BATCH = 3;

interface SavedPeerMatchState {
  dateKey: string;
  batchIndex: number;
  remainingRefreshes: number;
  shareUnlocked: boolean;
  greetedPeerIds: string[];
}

function loadPeerMatchState(todayDate: string): SavedPeerMatchState {
  try {
    const raw = localStorage.getItem(AUDIT_PEER_MATCH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedPeerMatchState;
      if (
        parsed &&
        parsed.dateKey === todayDate &&
        typeof parsed.batchIndex === 'number' &&
        typeof parsed.remainingRefreshes === 'number'
      ) {
        return {
          dateKey: todayDate,
          batchIndex: Math.max(0, parsed.batchIndex),
          remainingRefreshes: Math.max(0, Math.min(MAX_DAILY_PEER_REFRESHES, parsed.remainingRefreshes)),
          shareUnlocked: Boolean(parsed.shareUnlocked),
          greetedPeerIds: Array.isArray(parsed.greetedPeerIds) ? parsed.greetedPeerIds : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    dateKey: todayDate,
    batchIndex: 0,
    remainingRefreshes: MAX_DAILY_PEER_REFRESHES,
    shareUnlocked: false,
    greetedPeerIds: [],
  };
}

function persistPeerMatchState(state: SavedPeerMatchState) {
  try {
    localStorage.setItem(AUDIT_PEER_MATCH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

interface SavedAuditProgress {
  dateKey: string;
  qIndex: number;
  timeLeft: number;
  results: AuditQuestionResult[];
  accScore: number;
  q1Order: Q1Item[];
  q2Guess: number;
  textAnswer: string;
  q5Matches: { canonical: string; points: 10 | 20 }[];
}

function formatTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function loadSavedProgress(todayDate: string): SavedAuditProgress | null {
  try {
    const raw = localStorage.getItem(AUDIT_PROGRESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedAuditProgress;
    if (!parsed || parsed.dateKey !== todayDate) return null;
    if (typeof parsed.qIndex !== 'number' || parsed.qIndex < 0 || parsed.qIndex > 4) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistProgress(progress: SavedAuditProgress | null) {
  try {
    if (!progress) {
      localStorage.removeItem(AUDIT_PROGRESS_STORAGE_KEY);
    } else {
      localStorage.setItem(AUDIT_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    }
  } catch {
    // ignore storage errors
  }
}

export const DailyAuditView: React.FC<DailyAuditViewProps> = ({
  savedSession,
  onCompleteSession,
  onResetSession,
  onNominateAnswer: _onNominateAnswer,
  onGameActiveChange,
  onSwitchToCommunity: _onSwitchToCommunity,
  onChatWithPeer,
  onToast,
}) => {
  const todayDate = formatTodayDate();
  const [stage, setStage] = useState<Stage>(() => (savedSession ? 'summary' : 'idle'));
  const [savedProgress, setSavedProgress] = useState<SavedAuditProgress | null>(() =>
    savedSession ? null : loadSavedProgress(todayDate)
  );
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(Q_TIME_LIMITS[0]);
  const [results, setResults] = useState<AuditQuestionResult[]>([]);
  const [accScore, setAccScore] = useState(0);
  const [displayScore, setDisplayScore] = useState(0);
  const [lastResult, setLastResult] = useState<AuditQuestionResult | null>(null);
  const [session, setSession] = useState<AuditSessionResult | null>(savedSession);

  // Per-question interactive states
  const [q1Order, setQ1Order] = useState<Q1Item[]>(Q1_INITIAL_SHUFFLED);
  const [draggingId, setDraggingId] = useState<Q1Item['id'] | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const q1ListRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef(0);
  const dragCurrentIdxRef = useRef(-1);
  const [q2Guess, setQ2Guess] = useState(1150);
  const [textAnswer, setTextAnswer] = useState('');
  const [inputFocused, setInputFocused] = useState(false);

  // Q5 blitz states
  const [q5Input, setQ5Input] = useState('');
  const [q5Matches, setQ5Matches] = useState<{ canonical: string; points: 10 | 20 }[]>([]);
  const [q5Feedback, setQ5Feedback] = useState<string | null>(null);

  // Summary & guide drawers/modals
  const [showPeerDrawer, setShowPeerDrawer] = useState(false);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [activePastIssue, setActivePastIssue] = useState<PastAuditIssue | null>(null);
  const [peerMatch, setPeerMatch] = useState<SavedPeerMatchState>(() => loadPeerMatchState(todayDate));
  const [showGuide, setShowGuide] = useState(false);

  const feedbackTimerRef = useRef<number | null>(null);
  const submittedForQRef = useRef<number>(-1);
  const cardScrollerRef = useRef<HTMLDivElement | null>(null);
  const scrollToAuditCard = (cardIdx: number) => {
    const el = cardScrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: cardIdx * el.clientHeight, behavior: 'smooth' });
  };

  // Notify parent to hide/show top & bottom floating navbars (also slide out when drawer/modal is open)
  useEffect(() => {
    const active = stage === 'playing' || stage === 'feedback' || showPeerDrawer || showScoreModal || Boolean(activePastIssue);
    onGameActiveChange(active);
    return () => onGameActiveChange(false);
  }, [stage, showPeerDrawer, showScoreModal, activePastIssue, onGameActiveChange]);

  // Sync savedSession if reset externally
  useEffect(() => {
    if (!savedSession && stage === 'summary') {
      setSession(null);
      setStage('idle');
    } else if (savedSession && !session) {
      setSession(savedSession);
      setStage('summary');
    }
  }, [savedSession, session, stage]);

  // Rolling cash-register score counter animation during feedback
  useEffect(() => {
    if (stage !== 'feedback') {
      setDisplayScore(accScore);
      return;
    }
    const startVal = displayScore;
    const endVal = accScore;
    if (startVal === endVal) return;
    const startTime = performance.now();
    const duration = 520;
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(startVal + (endVal - startVal) * eased));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accScore, stage]);

  const finishQuestion = (res: AuditQuestionResult) => {
    if (submittedForQRef.current === qIndex) return;
    submittedForQRef.current = qIndex;
    setInputFocused(false);

    const nextResults = [...results, res];
    const nextAcc = accScore + res.points;
    setResults(nextResults);
    setLastResult(res);
    setAccScore(nextAcc);
    setStage('feedback');

    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      advanceAfterFeedback(nextResults, nextAcc);
    }, 1850);
  };

  const advanceAfterFeedback = (currResults: AuditQuestionResult[], currAcc: number) => {
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    if (qIndex < 4) {
      const nextQ = qIndex + 1;
      setQIndex(nextQ);
      setTimeLeft(Q_TIME_LIMITS[nextQ]);
      setTextAnswer('');
      setQ5Input('');
      setQ5Matches([]);
      setQ5Feedback(null);
      setStage('playing');
      const checkpoint: SavedAuditProgress = {
        dateKey: todayDate,
        qIndex: nextQ,
        timeLeft: Q_TIME_LIMITS[nextQ],
        results: currResults,
        accScore: currAcc,
        q1Order: Q1_INITIAL_SHUFFLED,
        q2Guess: 1150,
        textAnswer: '',
        q5Matches: [],
      };
      setSavedProgress(checkpoint);
      persistProgress(checkpoint);
    } else {
      const { rankTitle, beatPct } = getAuditRank(currAcc);
      const finalSession: AuditSessionResult = {
        issueNo: 42,
        totalPoints: currAcc,
        beatPct,
        rankTitle,
        results: currResults,
        completedAt: '今日已入账',
      };
      setSavedProgress(null);
      persistProgress(null);
      setSession(finalSession);
      setStage('summary');
      setShowScoreModal(true);
      onCompleteSession(finalSession);
    }
  };

  // Countdown timer during playing stage
  useEffect(() => {
    if (stage !== 'playing') return;
    if (timeLeft <= 0) {
      // Auto-submit current question on timeout
      if (qIndex === 0) finishQuestion(scoreQ1(q1Order.map((i) => i.id)));
      else if (qIndex === 1) finishQuestion(scoreQ2(q2Guess));
      else if (qIndex === 2) finishQuestion(scoreQ3(textAnswer));
      else if (qIndex === 3) finishQuestion(scoreQ4(textAnswer));
      else {
        const pts = q5Matches.reduce((a, b) => a + b.points, 0);
        finishQuestion({
          qIndex: 4,
          typeLabel: '限时狂飙',
          icon: '🔥',
          points: pts,
          badge: pts >= 120 ? '人形鞋库' : pts >= 60 ? '稳健输出' : '手速热身',
          quip:
            pts >= 100
              ? `30 秒狂敲 ${q5Matches.length} 个鞋牌砍下 ${pts} PTS，货架全在你脑子里！`
              : `共入账 ${q5Matches.length} 个鞋牌，下次试试多敲小众跑鞋 (+20)`,
          userAnswerSummary: q5Matches.length > 0 ? q5Matches.map((m) => m.canonical).join('、') : '未命中',
          standardAnswerSummary: '大众牌 +10/个（耐克/阿迪/安踏…）｜小众牌 +20/个（索康尼/HOKA/昂跑/萨洛蒙…）',
          tierColor: pts >= 80 ? 'green' : pts >= 40 ? 'blue' : pts > 0 ? 'amber' : 'gray',
          shake: pts === 0,
        });
      }
      return;
    }
    const tid = window.setTimeout(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearTimeout(tid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft, qIndex]);

  const startNewGame = () => {
    submittedForQRef.current = -1;
    setSavedProgress(null);
    persistProgress(null);
    setQIndex(0);
    setTimeLeft(Q_TIME_LIMITS[0]);
    setResults([]);
    setAccScore(0);
    setDisplayScore(0);
    setLastResult(null);
    setQ1Order(Q1_INITIAL_SHUFFLED);
    setDraggingId(null);
    setDragOffsetY(0);
    setQ2Guess(1150);
    setTextAnswer('');
    setQ5Input('');
    setQ5Matches([]);
    setQ5Feedback(null);
    setShowPeerDrawer(false);
    setStage('playing');
  };

  const resumeFromCheckpoint = () => {
    if (!savedProgress) {
      startNewGame();
      return;
    }
    submittedForQRef.current = savedProgress.qIndex - 1;
    setQIndex(savedProgress.qIndex);
    setTimeLeft(Math.max(3, savedProgress.timeLeft));
    setResults(savedProgress.results);
    setAccScore(savedProgress.accScore);
    setDisplayScore(savedProgress.accScore);
    setLastResult(null);
    setQ1Order(savedProgress.q1Order.length === 4 ? savedProgress.q1Order : Q1_INITIAL_SHUFFLED);
    setDraggingId(null);
    setDragOffsetY(0);
    setQ2Guess(savedProgress.q2Guess);
    setTextAnswer(savedProgress.textAnswer);
    setQ5Input('');
    setQ5Matches(savedProgress.q5Matches);
    setQ5Feedback(null);
    setStage('playing');
  };

  const handleExitMidway = () => {
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setInputFocused(false);
    setDraggingId(null);
    setDragOffsetY(0);
    const checkpoint: SavedAuditProgress = {
      dateKey: todayDate,
      qIndex,
      timeLeft: Math.max(1, timeLeft),
      results,
      accScore,
      q1Order,
      q2Guess,
      textAnswer,
      q5Matches,
    };
    setSavedProgress(checkpoint);
    persistProgress(checkpoint);
    setStage('idle');
    onToast('已暂存当前验货进度，可随时回来继续');
  };

  // Q1 Pointer-Event pure drag-to-reorder handlers
  const handleQ1PointerDown = (e: React.PointerEvent<HTMLDivElement>, id: Q1Item['id'], idx: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(id);
    setDragOffsetY(0);
    dragStartYRef.current = e.clientY;
    dragCurrentIdxRef.current = idx;
  };

  const handleQ1PointerMove = (e: React.PointerEvent<HTMLDivElement>, id: Q1Item['id']) => {
    if (draggingId !== id) return;
    const dy = e.clientY - dragStartYRef.current;
    const firstRow = q1ListRef.current?.children[0] as HTMLElement | undefined;
    const rowPitch = firstRow ? firstRow.getBoundingClientRect().height + 8 : 54;
    const curIdx = dragCurrentIdxRef.current;

    if (dy > rowPitch * 0.55 && curIdx < q1Order.length - 1) {
      const targetIdx = curIdx + 1;
      setQ1Order((prev) => {
        const next = [...prev];
        const [moved] = next.splice(curIdx, 1);
        next.splice(targetIdx, 0, moved);
        return next;
      });
      dragCurrentIdxRef.current = targetIdx;
      dragStartYRef.current += rowPitch;
      setDragOffsetY(e.clientY - dragStartYRef.current);
    } else if (dy < -rowPitch * 0.55 && curIdx > 0) {
      const targetIdx = curIdx - 1;
      setQ1Order((prev) => {
        const next = [...prev];
        const [moved] = next.splice(curIdx, 1);
        next.splice(targetIdx, 0, moved);
        return next;
      });
      dragCurrentIdxRef.current = targetIdx;
      dragStartYRef.current -= rowPitch;
      setDragOffsetY(e.clientY - dragStartYRef.current);
    } else {
      setDragOffsetY(dy);
    }
  };

  const handleQ1PointerEnd = () => {
    setDraggingId(null);
    setDragOffsetY(0);
    dragCurrentIdxRef.current = -1;
  };

  // Q5 blitz submit one brand (uncapped!)
  const handleQ5AddBrand = () => {
    const raw = q5Input.trim();
    if (!raw) return;
    const hit = matchQ5ShoeBrand(raw);
    if (!hit) {
      setQ5Feedback(`「${raw}」未命中词库，换个鞋牌试试`);
      setQ5Input('');
      return;
    }
    if (q5Matches.some((m) => m.canonical === hit.canonical)) {
      setQ5Feedback(`「${hit.canonical}」已入账，不重复计分`);
      setQ5Input('');
      return;
    }
    const nextList = [{ canonical: hit.canonical, points: hit.points }, ...q5Matches];
    setQ5Matches(nextList);
    setQ5Feedback(`+${hit.points} PTS · ${hit.canonical}`);
    setQ5Input('');
  };

  const handleCopyReceipt = () => {
    if (!session) return;
    const str = buildZeroSpoilerReceiptEmoji(session);
    navigator.clipboard?.writeText(str).catch(() => {});
    onToast('已复制零剧透今日小票战绩');
  };

  const q5CurrentPts = q5Matches.reduce((a, b) => a + b.points, 0);
  const timerPct = Math.round((timeLeft / Q_TIME_LIMITS[qIndex]) * 100);
  const isUrgent = stage === 'playing' && timeLeft <= 5;
  const peers = session ? getAuditPeers(session) : [];

  const handleResetDemo = () => {
    const freshPeer: SavedPeerMatchState = {
      dateKey: todayDate,
      batchIndex: 0,
      remainingRefreshes: MAX_DAILY_PEER_REFRESHES,
      shareUnlocked: false,
      greetedPeerIds: [],
    };
    setPeerMatch(freshPeer);
    persistPeerMatchState(freshPeer);
    setShowScoreModal(false);
    onResetSession();
    startNewGame();
  };

  const isCardMode = stage === 'idle' || stage === 'summary';

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${
        isCardMode ? 'bg-[#FAFAFC]' : 'bg-[#EAEBF9]'
      }`}
    >
      {/* Preload boutique background so entering quiz state has zero flicker */}
      <img src="./stickers/boutique-bg.jpg" alt="" aria-hidden="true" className="hidden" />

      {/* ==================== CARD MODE (IDLE & SUMMARY — Exact Same Snap Container & Smooth Scroll as 推荐!) ==================== */}
      {isCardMode && (
        <div
          ref={cardScrollerRef}
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-[#FAFAFC]"
        >
          {/* Card 0: Today's 3/4 3D CRT Big Card + Dual Pill Buttons */}
          <section className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]">
          {/* Rounded Single Card with Clean Soft Indigo-Lavender Radial Sky */}
          <div
            style={{
              background: 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #EEF1FF 54%, #DCE3FF 100%)',
            }}
            className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(17,19,24,0.08)] flex flex-col overflow-hidden"
          >
            {/* Upper Clean Stage: z-0 'Challenge' Watermark -> z-10 Enlarged 3D 3/4 CRT Overlapping Lower Half of Watermark */}
            <div className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-end pb-6">
              {/* Layer 1 (z-0): Giant Vertical-Gradient Background Word 'Challenge' (Aligned to Living @ 26%) */}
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

              {/* Layer 2 (z-10): Enlarged Hero 3D Skeuomorphic 3/4-View Retro CRT Monitor (Solidly Overlaps Lower Half of Challenge) */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative w-[300px] max-w-[90%] animate-sticker-float">
                  {/* Completed State ONLY: True 3D Side-View Perspective Thermal Receipt Slotted Into Top Purple Slot */}
                  {stage === 'summary' && session && (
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
                      {/* Inner Animated Receipt (keeps .animate-receipt-print separate so it NEVER overrides outer 3D perspective!) */}
                      <div className="animate-receipt-print relative drop-shadow-[2px_4px_8px_rgba(32,36,78,0.16)]">
                        <svg
                          viewBox="0 0 120 7"
                          preserveAspectRatio="none"
                          className="block w-full h-[6px] overflow-visible"
                          aria-hidden="true"
                        >
                          <path
                            d="M 0 7 L 0 5.5 L 6 1 L 12 5.5 L 18 1 L 24 5.5 L 30 1 L 36 5.5 L 42 1 L 48 5.5 L 54 1 L 60 5.5 L 66 1 L 72 5.5 L 78 1 L 84 5.5 L 90 1 L 96 5.5 L 102 1 L 108 5.5 L 114 1 L 120 5.5 L 120 7 Z"
                            fill="#FFFDF7"
                          />
                        </svg>
                        <div className="relative bg-gradient-to-br from-[#FFFDF8] via-[#FCF9F0] to-[#F5F0E2] border-l border-[#2D3154]/14 border-r-[2.5px] border-r-[#E5DEC9] px-2 pt-1 pb-3 space-y-1 overflow-hidden">
                          <div className="text-center font-display text-[9px] font-black text-[#1A1D33] border-b border-dashed border-[#D8D2C2] pb-0.5 whitespace-nowrap">
                            今日验货小票
                          </div>
                          <div className="flex items-center justify-between font-mono text-[8px] font-extrabold text-[#5358D6] tabular-nums whitespace-nowrap">
                            <span>总分</span>
                            <span>{session.totalPoints} PTS</span>
                          </div>
                          <div className="grid grid-cols-5 gap-0.5">
                            {session.results.map((r) => {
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
                            击败 {session.beatPct}% 买手
                          </div>
                          {/* Slot depth shadow where paper emerges from inside the dark slot */}
                          <div
                            aria-hidden="true"
                            style={{
                              background: 'linear-gradient(0deg, rgba(28,32,68,0.26) 0%, rgba(28,32,68,0.06) 55%, transparent 100%)',
                            }}
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-3.5"
                          />
                        </div>
                      </div>
                      {/* Front Purple Slot Rim Occluding Paper Base Seam */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-[-2px] bottom-0 z-30 h-[3px] rounded-full bg-gradient-to-r from-[#7B80E6] via-[#676CE0] to-[#565AD0] shadow-[0_1px_2px_rgba(24,26,64,0.35)]"
                      />
                    </div>
                  )}

                  {/* 3D Skeuomorphic 3/4-View Retro CRT Image (Blank Screen & Empty Top Slot) */}
                  <img
                    src="./stickers/retro-crt-3d.png"
                    alt="复古验货终端"
                    draggable={false}
                    className="relative z-10 w-full h-auto block select-none pointer-events-none"
                  />

                  {/* Live Perspective-Aligned Screen Typography Overlay on Blank CRT Glass */}
                  <div
                    style={{
                      left: '11%',
                      top: '27%',
                      width: '53%',
                      height: '43%',
                      transform: 'perspective(480px) rotateY(10deg) skewY(5.8deg)',
                    }}
                    className="absolute z-20 flex flex-col items-center justify-center text-center px-1.5 pointer-events-none"
                  >
                    {stage === 'summary' && session ? (
                      <div className="space-y-1">
                        <div className="font-mono text-[8.5px] font-bold tracking-[0.14em] text-[#9AC8FF] tabular-nums">
                          {todayDate}
                        </div>
                        <div className="font-display text-[17px] font-black tracking-[0.03em] text-[#F2FAFF] drop-shadow-[0_0_8px_rgba(125,211,252,0.5)] leading-tight">
                          今日已验货
                        </div>
                        <div className="text-[10.5px] font-bold text-[#86EFAC] tabular-nums">
                          已入账 {session.totalPoints} PTS
                        </div>
                        <div className="flex items-center justify-center gap-1 pt-0.5">
                          {[0, 1, 2, 3, 4].map((dot) => (
                            <span
                              key={dot}
                              className="w-1.5 h-1.5 rounded-full bg-[#86EFAC] shadow-[0_0_5px_rgba(134,239,172,0.9)]"
                            />
                          ))}
                        </div>
                      </div>
                    ) : savedProgress ? (
                      <div className="space-y-1">
                        <div className="font-mono text-[8.5px] font-bold tracking-[0.14em] text-[#9AC8FF] tabular-nums">
                          {todayDate}
                        </div>
                        <div className="font-display text-[17px] font-black tracking-[0.03em] text-[#F2FAFF] drop-shadow-[0_0_8px_rgba(125,211,252,0.5)] leading-tight">
                          验货进行中
                        </div>
                        <div className="text-[10.5px] font-bold text-[#86EFAC] tabular-nums">
                          已入账 {savedProgress.accScore} PTS
                        </div>
                        <div className="flex items-center justify-center gap-1 pt-0.5">
                          {[0, 1, 2, 3, 4].map((dot) => {
                            const done = dot < savedProgress.results.length;
                            const current = dot === savedProgress.qIndex;
                            return (
                              <span
                                key={dot}
                                className={`h-1.5 rounded-full ${
                                  done
                                    ? 'w-1.5 bg-[#86EFAC]'
                                    : current
                                    ? 'w-2.5 bg-[#7DD3FC]'
                                    : 'w-1.5 bg-[#7DD3FC]/35'
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="font-mono text-[9px] font-bold tracking-[0.14em] text-[#9AC8FF] tabular-nums">
                          {todayDate}
                        </div>
                        <div className="font-display text-[19px] font-black tracking-[0.04em] text-[#F2FAFF] drop-shadow-[0_0_8px_rgba(125,211,252,0.5)] leading-tight">
                          今日验货
                        </div>
                        <div className="flex items-center justify-center gap-1.5 pt-0.5">
                          {[0, 1, 2, 3, 4].map((dot) => (
                            <span
                              key={dot}
                              className={`w-1.5 h-1.5 rounded-full ${
                                dot === 0 ? 'bg-[#7DD3FC]' : 'bg-[#7DD3FC]/35'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Soft Ground Contact Ellipse Shadow */}
                <div
                  aria-hidden="true"
                  className="w-[216px] h-[16px] rounded-full bg-[#3A408C]/18 blur-[9px] -mt-2"
                />
              </div>
            </div>

            {/* Bottom Low-Amplitude Indigo Wave (Strictly 2 Lines, NO Right Arrow Icon!) */}
            <div className="relative shrink-0">
              <svg
                viewBox="0 0 360 32"
                preserveAspectRatio="none"
                className="block w-full h-[26px] -mb-[1px]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="dailyAuditWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4F54D1" />
                    <stop offset="100%" stopColor="#6369E6" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z"
                  fill="#B8C2F8"
                  fillOpacity="0.6"
                />
                <path
                  d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z"
                  fill="url(#dailyAuditWaveGrad)"
                />
              </svg>

              <div
                style={{ background: 'linear-gradient(90deg, #4F54D1 0%, #6369E6 100%)' }}
                className="px-5 pt-2.5 pb-5"
              >
                <h2 className="font-display text-[19px] font-black text-white tracking-[-0.015em] truncate">
                  每日5题积分战
                </h2>
                <p className="mt-1 text-[13px] font-medium text-white/85 tabular-nums truncate">
                  14,208人已参加
                </p>
              </div>
            </div>
          </div>

          {/* Bottom 1:1 Dual Pill Buttons */}
          <div className="mt-3 flex items-center gap-3 shrink-0">
            {stage === 'summary' && session ? (
              <>
                <button
                  onClick={() => setShowScoreModal(true)}
                  className="flex-1 h-[50px] rounded-full bg-[#ECECE8] hover:bg-[#E4E4DF] text-[#2E313B] font-display text-[15px] font-bold active:scale-97 transition-all"
                >
                  查看战绩
                </button>
                <button
                  onClick={() => setShowPeerDrawer(true)}
                  className="flex-1 h-[50px] rounded-full bg-[#5358D6] hover:bg-[#484DC6] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(83,88,214,0.28)] active:scale-97 transition-all"
                >
                  寻找同温层
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => scrollToAuditCard(1)}
                  className="flex-1 h-[50px] rounded-full bg-[#ECECE8] hover:bg-[#E4E4DF] text-[#2E313B] font-display text-[15px] font-bold active:scale-97 transition-all"
                >
                  跳过
                </button>
                <button
                  onClick={savedProgress ? resumeFromCheckpoint : startNewGame}
                  className="flex-1 h-[50px] rounded-full bg-[#5358D6] hover:bg-[#484DC6] text-white font-display text-[15px] font-bold shadow-[0_10px_22px_rgba(83,88,214,0.28)] active:scale-97 transition-all"
                >
                  {savedProgress ? '继续验货' : '开始验货'}
                </button>
              </>
            )}
          </div>
          </section>

          {/* Card 1 & Card 2: Full-Screen Past History Big Cards (ZERO white inner box-in-box — content floats directly on airy sky canvas!) */}
          {PAST_AUDIT_ISSUES.map((issue) => (
            <section
              key={issue.id}
              className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
            >
              {/* Rounded Big Card Container */}
              <div
                style={{
                  background: issue.participated
                    ? 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #EEF1FF 54%, #DCE3FF 100%)'
                    : 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #F1F4FB 54%, #E3E8F6 100%)',
                }}
                className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(17,19,24,0.08)] flex flex-col overflow-hidden"
              >
                {/* Upper Open Stage: z-0 'History' Watermark -> z-10 Borderless Content Overlapping Watermark Tightly */}
                <div className="relative flex-1 w-full overflow-hidden flex flex-col px-5 pt-5 pb-3">
                  {/* Layer 1 (z-0): Giant Vertical-Gradient Background Word 'History' (Positioned so score & Q1–Q2 solidly overlap its lower half!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      backgroundImage: 'linear-gradient(180deg, rgba(83,88,214,0.22) 0%, rgba(83,88,214,0.03) 100%)',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                      fontSize: '96px',
                    }}
                    className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                  >
                    History
                  </div>

                  {/* Top Row: Issue Date + Clean Translucent Status Pill */}
                  <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                    <span className="font-mono text-[12px] font-extrabold text-[#2E3250] tracking-wide">
                      TAGLESS #{issue.issueNo} · {issue.dateLabel}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        issue.participated
                          ? 'bg-[#5358D6]/12 text-[#5358D6]'
                          : 'bg-[#2E3250]/8 text-[#5B6078]'
                      }`}
                    >
                      {issue.participated ? '已参与' : '未参与'}
                    </span>
                  </div>

                  {/* Main Foreground Content (z-10, centered tightly over lower half of 'History' — ZERO blank gap!) */}
                  <div className="relative z-10 flex-1 flex flex-col justify-center pt-5 space-y-3">
                    {issue.participated && typeof issue.totalPoints === 'number' ? (
                      <div className="flex items-end justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display text-[38px] font-black text-[#5358D6] tabular-nums leading-none">
                            {issue.totalPoints}
                          </span>
                          <span className="text-[12.5px] font-bold text-[#7C8099]">PTS</span>
                          <span className="ml-1.5 text-[13px] font-extrabold text-[#2E3250]">
                            {getRankEmoji(issue.rankTitle || '')} {issue.rankTitle}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 pb-1">
                          {issue.questions.map((q) => {
                            const pts = q.myPoints ?? 0;
                            const dotBg =
                              pts >= 85
                                ? 'bg-[#34A873]'
                                : pts >= 45
                                ? 'bg-[#5358D6]'
                                : pts >= 15
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#C7CAD8]';
                            return <span key={q.qIndex} className={`w-2.5 h-2.5 rounded-[3px] ${dotBg}`} />;
                          })}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="font-display text-[22px] font-black text-[#2E3250] leading-tight">
                          这期未作答
                        </div>
                        <div className="text-[12.5px] text-[#646A78] mt-1">
                          5 道往期题和参考答案都可以直接看
                        </div>
                      </div>
                    )}

                    {/* Clean Hairline-Divided 5-Question List Directly on Sky Canvas */}
                    <div className="divide-y divide-[#5358D6]/10 border-t border-[#5358D6]/10">
                      {issue.questions.map((q) => (
                        <div
                          key={q.qIndex}
                          className="py-2.5 flex items-center justify-between gap-2 text-[13.5px]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[13.5px] shrink-0">{q.icon}</span>
                            <span className="font-mono text-[11.5px] font-bold text-[#7A8099] shrink-0">
                              Q{q.qIndex + 1}
                            </span>
                            <span className="font-semibold text-[#1E2235] truncate">{q.shortTitle}</span>
                          </div>
                          {issue.participated && typeof q.myPoints === 'number' && (
                            <span className="font-mono text-[12.5px] font-extrabold text-[#5358D6] tabular-nums shrink-0">
                              +{q.myPoints}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Low-Amplitude Wave (Aligned with Today's Card & Community Cards) */}
                <div className="relative shrink-0">
                  <svg
                    viewBox="0 0 360 32"
                    preserveAspectRatio="none"
                    className="block w-full h-[26px] -mb-[1px]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={`pastWaveGrad-${issue.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={issue.participated ? '#4F54D1' : '#5E658C'} />
                        <stop offset="100%" stopColor={issue.participated ? '#6369E6' : '#747CA6'} />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z"
                      fill={issue.participated ? '#B8C2F8' : '#C5CBE2'}
                      fillOpacity="0.6"
                    />
                    <path
                      d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z"
                      fill={`url(#pastWaveGrad-${issue.id})`}
                    />
                  </svg>

                  <div
                    style={{
                      background: issue.participated
                        ? 'linear-gradient(90deg, #4F54D1 0%, #6369E6 100%)'
                        : 'linear-gradient(90deg, #5E658C 0%, #747CA6 100%)',
                    }}
                    className="px-5 pt-2.5 pb-5"
                  >
                    <h2 className="font-display text-[19px] font-black text-white tracking-[-0.015em] truncate">
                      {issue.participated
                        ? `往日验货 · ${issue.dateLabel}战绩`
                        : `往日验货 · ${issue.dateLabel}题库`}
                    </h2>
                    <p className="mt-1 text-[13px] font-medium text-white/85 tabular-nums truncate">
                      {issue.participated
                        ? `${issue.participantsText} · 超过 ${issue.beatPct}% 的人`
                        : `${issue.participantsText} · 可直接看答案`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Strictly 1 Single Full-Width Action Button Below Big Card */}
              <div className="mt-3 shrink-0">
                <button
                  onClick={() => setActivePastIssue(issue)}
                  className={`w-full h-[50px] rounded-full font-display text-[15px] font-bold active:scale-97 transition-all ${
                    issue.participated
                      ? 'bg-[#5358D6] hover:bg-[#484DC6] text-white shadow-[0_10px_22px_rgba(83,88,214,0.28)]'
                      : 'bg-[#ECECE8] hover:bg-[#E4E4DF] text-[#2E313B]'
                  }`}
                >
                  {issue.participated ? '查看战绩与题库详情' : '查看题目与答案示例'}
                </button>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ==================== ACTIVE GAMEPLAY MODE (PLAYING & FEEDBACK — Full-Screen Pixel Boutique + CRT HUD) ==================== */}
      {!isCardMode && (
        <>
          {/* L1 (z-0): Full-Bleed Light Pastel Pixel Boutique Shop Background */}
          <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
            <img
              src="./stickers/boutique-bg.jpg"
              alt="拆签像素精品店"
              className="w-full h-full object-cover"
            />
            <div
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0) 78%, rgba(24,26,56,0.16) 100%)',
              }}
              className="absolute inset-0"
            />
          </div>

          {/* Lower CRT HUD / Cash-Register Feedback Terminal */}
          <div
            className={`absolute inset-x-0 z-20 flex flex-col items-center px-5 transition-all duration-300 ${
              stage === 'playing'
                ? inputFocused
                  ? 'bottom-[-170px] opacity-40 scale-95 pointer-events-none'
                  : 'bottom-[18px]'
                : 'bottom-[calc(50%-110px)]'
            }`}
          >
            <div
              className={`relative z-10 w-[282px] transition-all duration-300 ${
                stage === 'feedback' && lastResult?.shake ? 'animate-shake' : ''
              }`}
            >
              <div className="relative rounded-[18px] bg-[#F2ECE1] border-[2.5px] border-[#34385A] p-3 shadow-[inset_0_3px_0_#FFFFFF,inset_0_-4px_0_#D8CEBE,0_10px_24px_rgba(32,36,78,0.2)]">
                <div className="rounded-[12px] bg-[#646AE2] border-[2px] border-[#2A2E6E] p-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]">
                  <div className="relative rounded-[8px] bg-[#141A2E] border border-[#2C365E] min-h-[144px] px-3.5 py-3 flex flex-col justify-center items-center text-center overflow-hidden crt-scanlines">
                    {/* Stage: PLAYING (Compact Live HUD!) */}
                    {stage === 'playing' && (
                      <div className="relative z-10 w-full space-y-2.5 text-left">
                        <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                          <span className="text-[#93C5FD]">ITEM 0{qIndex + 1} / 05</span>
                          <span className="text-[#86EFAC] tabular-nums">ACC: {accScore} PTS</span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-3 w-full rounded-[4px] bg-[#0B0F1D] border border-[#32406E] p-0.5 overflow-hidden">
                            <div
                              style={{ width: `${timerPct}%` }}
                              className={`h-full rounded-[2px] transition-all duration-500 ${
                                isUrgent ? 'bg-[#E53E70] animate-pulse' : 'bg-[#60A5FA]'
                              }`}
                            />
                          </div>
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className="text-[#9AC8FF]/80">验货终端运行中</span>
                            <span className={`font-bold tabular-nums ${isUrgent ? 'text-[#FF6B9A]' : 'text-white'}`}>
                              {timeLeft}s
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Stage: FEEDBACK (Cash-register score rollup + Quip!) */}
                    {stage === 'feedback' && lastResult && (
                      <div
                        onClick={() => advanceAfterFeedback(results, accScore)}
                        className="relative z-10 w-full space-y-1.5 cursor-pointer"
                      >
                        <div className="flex items-center justify-between font-mono text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-[#5358D6] text-white font-bold">
                            {lastResult.badge}
                          </span>
                          <span
                            className={`font-black text-[13px] tabular-nums ${
                              lastResult.points > 0 ? 'text-[#86EFAC]' : 'text-[#FDA4AF]'
                            }`}
                          >
                            +{lastResult.points} PTS
                          </span>
                        </div>
                        <div className="font-mono text-[22px] font-black text-white tabular-nums tracking-tight">
                          ACC: {displayScore} PTS
                        </div>
                        <p className="text-[11px] leading-[1.45] text-[#D6E6FF] line-clamp-2">
                          {lastResult.quip}
                        </p>
                        <div className="text-[9px] font-mono text-[#93C5FD]/65 pt-0.5">轻点屏幕立即下一题 ›</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mx-1 -mt-1 rounded-b-[12px] rounded-t-[4px] bg-[#E8E0D2] border-[2.5px] border-[#34385A] px-3.5 py-2.5 flex items-center justify-between shadow-[inset_0_2px_0_#FAF6EE,0_8px_16px_rgba(32,36,78,0.16)]">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-[#D5CBB8] border-[1.5px] border-[#34385A]" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#D5CBB8] border-[1.5px] border-[#34385A]" />
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-[#646AE2] border border-[#2A2E6E]" />
                </div>
                <div className="w-[106px] h-4 rounded-[3px] bg-[#D8CEBE] border-[1.5px] border-[#34385A] flex items-center px-1.5 gap-1.5">
                  <div className="flex-1 h-1 bg-[#262A44] rounded-full" />
                  <span className="w-2 h-2 rounded-full bg-[#34A873]" />
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Top-Left Exit Pill + Compact Progress/Timer Strip during Playing (Cleanly below iOS Status Bar) */}
      {stage === 'playing' && (
        <div className="absolute top-[48px] left-4 right-4 z-40 flex items-center justify-between gap-2 pointer-events-none">
          <button
            onClick={handleExitMidway}
            className="pointer-events-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-xl border border-white/95 shadow-sm text-[12px] font-bold text-[#1E2235] hover:bg-white active:scale-95 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.4} />
            <span>退出</span>
          </button>

          {inputFocused && (
            <div className="pointer-events-auto rounded-full bg-[#141A2E]/92 backdrop-blur-md px-3.5 py-1.5 flex items-center gap-2.5 text-white font-mono text-[11px] shadow-md">
              <span className="text-[#93C5FD]">0{qIndex + 1}/05</span>
              <span className={isUrgent ? 'text-[#FF6B9A] font-bold animate-pulse' : 'text-white font-bold'}>
                ⏱ {timeLeft}s
              </span>
              <span className="text-[#86EFAC]">{accScore} PTS</span>
            </div>
          )}
        </div>
      )}

      {/* L3 (z-30): Dynamic Question Card (Springs up cleanly above CRT during playing!) */}
      {stage === 'playing' && (
        <div
          className="absolute inset-x-4 top-[90px] z-30 transition-all duration-250"
        >
          <div
            key={`q-card-${qIndex}`}
            className="animate-audit-card-pop rounded-[26px] bg-white/96 backdrop-blur-xl border border-white shadow-[0_20px_48px_rgba(24,28,68,0.18)] p-5 space-y-4"
          >
            {/* Question Header */}
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#F0F4FF] text-[#2E4DA7] font-display text-[11px] font-bold">
                Q{qIndex + 1} ·{' '}
                {qIndex === 0
                  ? '价格排序'
                  : qIndex === 1
                  ? '精准拆溢价'
                  : qIndex === 2
                  ? '逆向稀有度'
                  : qIndex === 3
                  ? '接力极值鉴宝'
                  : '30秒限时狂飙'}
              </span>
              <span
                className={`font-display text-[11px] font-bold tabular-nums ${
                  qIndex === 4 ? 'text-[#5358D6]' : 'text-[#646A78]'
                }`}
              >
                {qIndex === 4 ? '上不封顶' : '满分 100 PTS'}
              </span>
            </div>

            {/* Q1: Appliance Price Sorting (Pure Pointer Drag-to-Reorder) */}
            {qIndex === 0 && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <h3 className="font-display text-[16px] font-extrabold text-[#0D0E12] leading-snug">
                    按「官方标准零售价」从高到低排序
                  </h3>
                  <div className="text-[11.5px] font-medium text-[#7A8099]">
                    长按或按住卡片上下拖拽排序
                  </div>
                </div>
                <div ref={q1ListRef} className="space-y-2 relative">
                  {q1Order.map((item, idx) => {
                    const isDragging = draggingId === item.id;
                    return (
                      <div
                        key={item.id}
                        onPointerDown={(e) => handleQ1PointerDown(e, item.id, idx)}
                        onPointerMove={(e) => handleQ1PointerMove(e, item.id)}
                        onPointerUp={handleQ1PointerEnd}
                        onPointerCancel={handleQ1PointerEnd}
                        style={{
                          touchAction: 'none',
                          transform: isDragging ? `translateY(${dragOffsetY}px) scale(1.03)` : 'translateY(0) scale(1)',
                          transition: isDragging
                            ? 'box-shadow 140ms ease, border-color 140ms ease'
                            : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease',
                        }}
                        className={`relative rounded-[16px] px-3.5 py-2.5 flex items-center justify-between gap-2 select-none border ${
                          isDragging
                            ? 'z-20 bg-white border-[#5358D6] shadow-[0_12px_26px_rgba(83,88,214,0.22)] cursor-grabbing'
                            : 'z-10 bg-[#F7F8FC] border-transparent hover:border-[#D9DDFB] cursor-grab'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full font-display text-[11px] font-bold flex items-center justify-center shrink-0 ${
                              isDragging ? 'bg-[#5358D6] text-white' : 'bg-[#0D0E12] text-white'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-bold text-[#0D0E12] truncate">
                              {item.id}. {item.name}
                            </div>
                          </div>
                        </div>
                        <GripVertical
                          className={`w-4 h-4 shrink-0 ${isDragging ? 'text-[#5358D6]' : 'text-[#9CA3AF]'}`}
                        />
                      </div>
                    );
                  })}
                </div>
                <button
                  onClick={() => finishQuestion(scoreQ1(q1Order.map((i) => i.id)))}
                  className="w-full h-11 rounded-full bg-[#5358D6] text-white font-display text-[14px] font-bold shadow-[0_8px_18px_rgba(83,88,214,0.3)] active:scale-98"
                >
                  确认排序入账
                </button>
              </div>
            )}

            {/* Q2: Resale Price Slider */}
            {qIndex === 1 && (
              <div className="space-y-4">
                <h3 className="font-display text-[15px] font-extrabold text-[#0D0E12] leading-snug">
                  官方 ¥1,899 头戴降噪耳机（半年 95 新箱说全），二手平台真实平均成交价是多少？
                </h3>

                <div className="rounded-[20px] bg-[#F5F6FC] py-4 px-4 text-center space-y-3">
                  <div className="font-display text-[36px] font-black text-[#5358D6] tabular-nums leading-none">
                    ¥{q2Guess.toLocaleString()}
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={1800}
                    step={10}
                    value={q2Guess}
                    onChange={(e) => setQ2Guess(Number(e.target.value))}
                    className="w-full accent-[#5358D6] cursor-pointer h-2"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-[#646A78] tabular-nums">
                    <span>¥200</span>
                    <span>¥1,000</span>
                    <span>¥1,800</span>
                  </div>
                </div>

                <button
                  onClick={() => finishQuestion(scoreQ2(q2Guess))}
                  className="w-full h-11 rounded-full bg-[#5358D6] text-white font-display text-[14px] font-bold shadow-[0_8px_18px_rgba(83,88,214,0.3)] active:scale-98"
                >
                  锁定估价
                </button>
              </div>
            )}

            {/* Q3: Reverse Rarity Enumeration */}
            {qIndex === 2 && (
              <div className="space-y-3.5">
                <h3 className="font-display text-[16px] font-extrabold text-[#0D0E12] leading-snug">
                  说出一个 ¥500 以内、口碑公认好穿的通勤 / 慢跑鞋品牌
                </h3>
                <input
                  value={textAnswer}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && finishQuestion(scoreQ3(textAnswer))}
                  placeholder="示例：必迈"
                  className="w-full h-12 px-4 rounded-[16px] bg-[#F5F6FA] border border-[#DDE1F5] text-[15px] font-semibold text-[#0D0E12] focus:outline-none focus:border-[#5358D6]"
                />
                <button
                  onClick={() => finishQuestion(scoreQ3(textAnswer))}
                  className="w-full h-11 rounded-full bg-[#5358D6] text-white font-display text-[14px] font-bold shadow-[0_8px_18px_rgba(83,88,214,0.3)] active:scale-98"
                >
                  提交验货
                </button>
              </div>
            )}

            {/* Q4: Relay Vintage Brand Duel */}
            {qIndex === 3 && (
              <div className="space-y-3.5">
                <div className="rounded-[14px] bg-[#FDF2F5] px-3 py-2 flex items-center justify-between text-[12px]">
                  <span className="font-bold text-[#B82E58]">擂主 @可乐加冰</span>
                  <span className="font-display font-extrabold text-[#E53E70] tabular-nums">耐克 Nike · 1964</span>
                </div>
                <h3 className="font-display text-[15.5px] font-extrabold text-[#0D0E12] leading-snug">
                  说出一个创立年份更早的服饰 / 运动 / 鞋包品牌，越早得分越高！
                </h3>
                <input
                  value={textAnswer}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  onChange={(e) => setTextAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && finishQuestion(scoreQ4(textAnswer))}
                  placeholder="示例：李维斯"
                  className="w-full h-12 px-4 rounded-[16px] bg-[#F5F6FA] border border-[#DDE1F5] text-[15px] font-semibold text-[#0D0E12] focus:outline-none focus:border-[#5358D6]"
                />
                <button
                  onClick={() => finishQuestion(scoreQ4(textAnswer))}
                  className="w-full h-11 rounded-full bg-[#5358D6] text-white font-display text-[14px] font-bold shadow-[0_8px_18px_rgba(83,88,214,0.3)] active:scale-98"
                >
                  出招反杀
                </button>
              </div>
            )}

            {/* Q5: 30s Shoe Brand Blitz (Uncapped!) */}
            {qIndex === 4 && (
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-[15.5px] font-extrabold text-[#0D0E12] leading-snug">
                    30 秒狂敲「鞋类品牌」
                  </h3>
                  <span className="font-display text-[14px] font-black text-[#5358D6] tabular-nums shrink-0">
                    {q5CurrentPts} PTS
                  </span>
                </div>

                {/* Live Tag Pool */}
                <div className="min-h-[68px] max-h-[110px] overflow-y-auto no-scrollbar rounded-[16px] bg-[#F5F6FA] p-2.5 flex flex-wrap gap-1.5 content-start">
                  {q5Matches.length === 0 ? (
                    <span className="text-[12px] text-[#8E94A4] m-auto">大众牌 +10 · 小众牌 +20 · 上不封顶</span>
                  ) : (
                    q5Matches.map((m) => (
                      <span
                        key={m.canonical}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums animate-fly-in ${
                          m.points === 20
                            ? 'bg-[#5358D6] text-white'
                            : 'bg-[#DCF3E6] text-[#1E7A50]'
                        }`}
                      >
                        {m.canonical} +{m.points}
                      </span>
                    ))
                  )}
                </div>

                {q5Feedback && (
                  <div className="text-[11px] font-semibold text-[#5358D6] text-center">{q5Feedback}</div>
                )}

                <div className="flex gap-2">
                  <input
                    value={q5Input}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    onChange={(e) => setQ5Input(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleQ5AddBrand()}
                    placeholder="示例：萨洛蒙（敲完按回车）"
                    className="flex-1 h-11 px-4 rounded-full bg-[#F5F6FA] border border-[#DDE1F5] text-[14px] font-semibold text-[#0D0E12] focus:outline-none focus:border-[#5358D6]"
                  />
                  <button
                    onClick={handleQ5AddBrand}
                    className="px-4 h-11 rounded-full bg-[#5358D6] text-white font-display text-[13px] font-bold inline-flex items-center gap-1 active:scale-95"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                    <span>入账</span>
                  </button>
                </div>

                <button
                  onClick={() =>
                    finishQuestion({
                      qIndex: 4,
                      typeLabel: '限时狂飙',
                      icon: '🔥',
                      points: q5CurrentPts,
                      badge: q5CurrentPts >= 120 ? '人形鞋库' : q5CurrentPts >= 60 ? '稳健输出' : '提前收官',
                      quip: `共入账 ${q5Matches.length} 个鞋牌，拿到 ${q5CurrentPts} PTS！`,
                      userAnswerSummary:
                        q5Matches.length > 0 ? q5Matches.map((m) => m.canonical).join('、') : '未命中',
                      standardAnswerSummary: '大众牌 +10/个（耐克/阿迪/安踏…）｜小众牌 +20/个（索康尼/HOKA/昂跑/萨洛蒙…）',
                      tierColor: q5CurrentPts >= 80 ? 'green' : q5CurrentPts >= 40 ? 'blue' : q5CurrentPts > 0 ? 'amber' : 'gray',
                    })
                  }
                  className="w-full py-1.5 text-[12px] font-semibold text-[#646A78]"
                >
                  提前交卷结算
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Half-Screen Drawer: 「寻找同温层」3-Buyer Match + 3 Daily Refreshes + 1 Share-to-Unlock Bonus */}
      {showPeerDrawer && session && peers.length > 0 && (() => {
        const totalBatches = Math.max(1, Math.floor(peers.length / PEERS_PER_BATCH));
        const safeBatch = Math.min(peerMatch.batchIndex, totalBatches - 1);
        const currentBatchPeers = peers.slice(
          safeBatch * PEERS_PER_BATCH,
          safeBatch * PEERS_PER_BATCH + PEERS_PER_BATCH
        );

        const canRegularRefresh = peerMatch.remainingRefreshes > 0;
        const canShareUnlock = peerMatch.remainingRefreshes === 0 && !peerMatch.shareUnlocked;

        const handleRegularRefresh = () => {
          if (!canRegularRefresh) return;
          const nextState: SavedPeerMatchState = {
            ...peerMatch,
            dateKey: todayDate,
            batchIndex: Math.min(totalBatches - 1, peerMatch.batchIndex + 1),
            remainingRefreshes: peerMatch.remainingRefreshes - 1,
          };
          setPeerMatch(nextState);
          persistPeerMatchState(nextState);
        };

        const handleShareUnlockRefresh = () => {
          if (!canShareUnlock) return;
          const inviteText = `我在「拆签」今日验货拿了 ${session.totalPoints} PTS（${session.rankTitle}），快来测测你的消费清醒度 👉 https://genki-life.github.io/tagless/`;
          navigator.clipboard?.writeText(inviteText).catch(() => {});
          const nextState: SavedPeerMatchState = {
            ...peerMatch,
            dateKey: todayDate,
            batchIndex: Math.min(totalBatches - 1, peerMatch.batchIndex + 1),
            shareUnlocked: true,
          };
          setPeerMatch(nextState);
          persistPeerMatchState(nextState);
          onToast('分享成功！已额外解锁 1 次换一换机会');
        };

        const handleGreetPeer = (peer: AuditMatchPeer) => {
          if (!peerMatch.greetedPeerIds.includes(peer.id)) {
            const nextState: SavedPeerMatchState = {
              ...peerMatch,
              dateKey: todayDate,
              greetedPeerIds: [...peerMatch.greetedPeerIds, peer.id],
            };
            setPeerMatch(nextState);
            persistPeerMatchState(nextState);
          }
          setShowPeerDrawer(false);
          onChatWithPeer(peer, peer.icebreakers[0]);
        };

        return (
          <div
            onClick={() => setShowPeerDrawer(false)}
            className="absolute inset-0 z-50 bg-[#0D0E12]/45 backdrop-blur-xs flex flex-col justify-end"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-[28px] px-4 pt-4 pb-7 space-y-3 shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-1">
                <div>
                  <div className="font-display text-[17px] font-extrabold text-[#0D0E12]">寻找同温层</div>
                  <div className="text-[11.5px] text-[#646A78]">为你挑出 3 位今日同分段买手，自由选择打招呼</div>
                </div>
                <button
                  onClick={() => setShowPeerDrawer(false)}
                  aria-label="关闭"
                  className="w-8 h-8 rounded-full bg-[#F5F5F7] flex items-center justify-center text-[#0D0E12]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 3 Compact Buyer Comparison Cards (Fits cleanly in 1 mobile screen!) */}
              <div key={`peer-batch-${safeBatch}`} className="space-y-2.5 animate-in fade-in duration-200">
                {currentBatchPeers.map((peer) => {
                  const greeted = peerMatch.greetedPeerIds.includes(peer.id);
                  return (
                    <div
                      key={peer.id}
                      className="rounded-[18px] bg-[#F7F8FC] border border-[#E8EBF5] px-3.5 py-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <UserAvatar
                          seed={peer.name || peer.char}
                          alt={peer.name}
                          className="w-11 h-11 ring-2 ring-white shadow-xs shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-display text-[14px] font-extrabold text-[#0D0E12] truncate">
                              {peer.name}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5358D6] text-[10px] font-bold shrink-0">
                              {peer.rankTitle}
                            </span>
                            <span className="font-mono text-[11px] font-extrabold text-[#5358D6] tabular-nums shrink-0">
                              {peer.score} PTS
                            </span>
                          </div>
                          <div className="text-[11.5px] font-semibold text-[#3C415C] truncate">
                            <span className="text-[#5358D6]">{peer.anchorTag}</span>
                            <span className="text-[#8E94A4] mx-1">·</span>
                            <span className="text-[#555A70] font-normal">{peer.anchorDetail}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleGreetPeer(peer)}
                        className={`shrink-0 h-8 px-3 rounded-full font-display text-[12px] font-bold inline-flex items-center justify-center gap-1 transition-all active:scale-95 ${
                          greeted
                            ? 'bg-[#EEF0FF] text-[#5358D6] border border-[#5358D6]/25'
                            : 'bg-[#5358D6] text-white shadow-[0_4px_12px_rgba(83,88,214,0.26)]'
                        }`}
                      >
                        {!greeted && <MessageCircle className="w-3.5 h-3.5" />}
                        <span>{greeted ? '已打招呼' : '打招呼'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Global Refresh / Share-to-Unlock Button */}
              {canRegularRefresh ? (
                <button
                  onClick={handleRegularRefresh}
                  className="w-full h-11 rounded-full bg-[#F5F6FA] border border-[#E2E5F2] text-[#2E3250] hover:bg-[#ECEEF6] font-display text-[13px] font-bold inline-flex items-center justify-center gap-1.5 active:scale-97 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>
                    换一换（剩余 {peerMatch.remainingRefreshes}/{MAX_DAILY_PEER_REFRESHES}）
                  </span>
                </button>
              ) : canShareUnlock ? (
                <button
                  onClick={handleShareUnlockRefresh}
                  className="w-full h-11 rounded-full bg-[#EEF0FF] border-[1.5px] border-[#5358D6] text-[#5358D6] hover:bg-[#E4E7FF] font-display text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(83,88,214,0.14)] active:scale-97 transition-all"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>分享给好友，再领 1 次换一换（今日限 1 次）</span>
                </button>
              ) : (
                <button
                  disabled
                  className="w-full h-11 rounded-full bg-[#F3F4F6] text-[#9CA3AF] font-display text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-not-allowed"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>今日换一换次数已用完</span>
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Centered Modal: 「查看战绩」 Full Detailed Thermal Receipt + 晒今日小票 CTA */}
      {showScoreModal && session && (
        <div
          onClick={() => setShowScoreModal(false)}
          className="absolute inset-0 z-[75] bg-black/45 backdrop-blur-sm flex items-center justify-center px-5 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[324px] flex flex-col items-center space-y-3"
          >
            {/* Complete Jagged Thermal Receipt */}
            <div className="relative w-full drop-shadow-[0_18px_40px_rgba(16,18,48,0.3)]">
              {/* Top Sawtooth Edge */}
              <svg viewBox="0 0 324 9" preserveAspectRatio="none" className="block w-full h-[9px]" aria-hidden="true">
                <path
                  d="M 1 9 L 1 7.5 L 11 1.5 L 21 7.5 L 31 1.5 L 41 7.5 L 51 1.5 L 61 7.5 L 71 1.5 L 81 7.5 L 91 1.5 L 101 7.5 L 111 1.5 L 121 7.5 L 131 1.5 L 141 7.5 L 151 1.5 L 161 7.5 L 171 1.5 L 181 7.5 L 191 1.5 L 201 7.5 L 211 1.5 L 221 7.5 L 231 1.5 L 241 7.5 L 251 1.5 L 261 7.5 L 271 1.5 L 281 7.5 L 291 1.5 L 301 7.5 L 311 1.5 L 323 7.5 L 323 9 Z"
                  fill="#FFFDF7"
                />
              </svg>

              <div className="relative bg-[#FFFDF7] px-5 pt-4 pb-5 rounded-b-[20px] space-y-3.5">
                {/* Close × Button */}
                <button
                  onClick={() => setShowScoreModal(false)}
                  aria-label="关闭战绩小票"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#F3F1EA] hover:bg-[#E9E6DC] text-[#5B5F75] flex items-center justify-center active:scale-90 transition-all"
                >
                  <X className="w-4 h-4" strokeWidth={2.3} />
                </button>

                {/* Header: Date, Title, Big Score, Rank Badge & Beat % */}
                <div className="text-center pb-3 border-b border-dashed border-[#DCD7C9] space-y-1">
                  <div className="font-mono text-[10.5px] font-bold tracking-[0.18em] text-[#646A78] tabular-nums">
                    {todayDate}
                  </div>
                  <div className="font-display text-[17px] font-black text-[#0D0E12]">今日验货小票</div>
                  <div className="pt-1 font-display text-[36px] font-black text-[#5358D6] tabular-nums leading-none">
                    {session.totalPoints}
                    <span className="text-[14px] font-bold text-[#8E94A4]"> PTS</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF0FF] text-[#2E4DA7] text-[12px] font-bold mt-1">
                    <span>
                      {getRankEmoji(session.rankTitle)} {session.rankTitle}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">击败今日 {session.beatPct}% 买手</span>
                  </div>
                </div>

                {/* 5-Question Detailed Color-Coded Breakdown */}
                <div className="space-y-2 py-0.5">
                  {session.results.map((r) => {
                    const blockBg =
                      r.points >= 85
                        ? 'bg-[#34A873] text-white'
                        : r.points >= 45
                        ? 'bg-[#5358D6] text-white'
                        : r.points >= 15
                        ? 'bg-[#F59E0B] text-white'
                        : 'bg-[#E5E7EB] text-[#646A78]';
                    return (
                      <div key={r.qIndex} className="flex items-center justify-between gap-2 text-[12.5px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span>{r.icon}</span>
                          <span className="font-mono font-bold text-[#4B505E]">Q{r.qIndex + 1}</span>
                          <span className="font-semibold text-[#0D0E12] truncate">{r.typeLabel}</span>
                          <span className="text-[10.5px] text-[#7A8099] truncate">· {r.badge}</span>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-0.5 rounded-[6px] font-mono text-[11px] font-bold tabular-nums ${blockBg}`}
                        >
                          +{r.points} PTS
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Barcode Decoration */}
                <div className="h-4 w-full flex items-stretch justify-between gap-[1.5px] opacity-65 pt-0.5">
                  {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2].map((w, i) => (
                    <div key={i} className="bg-[#0D0E12]" style={{ flex: w }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Actions Directly Below Full Receipt: 寻找同温层 + 晒今日小票 */}
            <div className="w-full space-y-2">
              <button
                onClick={() => {
                  setShowScoreModal(false);
                  setShowPeerDrawer(true);
                }}
                className="w-full h-12 rounded-full bg-[#5358D6] hover:bg-[#484DC6] text-white font-display text-[15px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(83,88,214,0.36)] active:scale-97 transition-all"
              >
                <Users className="w-4 h-4" />
                <span>寻找同温层</span>
              </button>

              <button
                onClick={handleCopyReceipt}
                className="w-full h-11 rounded-full bg-white/95 hover:bg-white text-[#181B32] font-display text-[14px] font-bold inline-flex items-center justify-center gap-1.5 shadow-sm active:scale-97 transition-all"
              >
                <Share2 className="w-4 h-4 text-[#5358D6]" />
                <span>晒今日小票</span>
              </button>
            </div>

            <button
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-white/80 hover:text-white active:scale-95"
            >
              <RotateCcw className="w-3 h-3" />
              <span>再玩一次（演示用）</span>
            </button>
          </div>
        </div>
      )}

      {/* Past Audit Issue Review Modal (Participated & Unparticipated) */}
      {activePastIssue && (
        <PastAuditDetailModal issue={activePastIssue} onClose={() => setActivePastIssue(null)} />
      )}

      {/* 5-Page Swipeable Gameplay Guide Modal */}
      {showGuide && <AuditGuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
};
