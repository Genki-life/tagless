import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  CornerDownLeft,
  Crown,
  GripVertical,
  KeyRound,
  RotateCcw,
  Tag,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Q1_INITIAL_SHUFFLED, Q1Item } from '../data/dailyAuditData';
import {
  ALL_PARTY_BOTS,
  buildPartyQuestion,
  DEFAULT_PARTY_BOTS,
  getPartyHighlightTag,
  matchQ5ShoeBrand,
  PARTY_REACTIONS,
  PARTY_SPECIALTIES,
  PartyDurationSec,
  PartyMode,
  PartyPlayer,
  PartyRoundQuestion,
  PartySpecialty,
  scorePartyQuestion,
  simulateBotRoundAnswer,
  WAITING_PARTY_ROOMS,
  WaitingPartyRoom,
} from '../data/partyAuditData';
import { UserAvatar } from './UserAvatar';

interface PartyAuditViewProps {
  myName: string;
  myAvatarSeed: string;
  autoJoinRoomId?: string | null;
  onConsumeAutoJoinRoom?: () => void;
  onGameActiveChange: (isFullscreenPlaying: boolean) => void;
  onAddFriendFromParty: (player: { name: string; avatarSeed: string; highlightTag: string; score: number; roomCode: string }) => void;
  onToast: (msg: string) => void;
}

type PartyStage = 'lobby' | 'playing' | 'reveal' | 'summary';

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const PartyAuditView: React.FC<PartyAuditViewProps> = ({
  myName,
  myAvatarSeed,
  autoJoinRoomId,
  onConsumeAutoJoinRoom,
  onGameActiveChange,
  onAddFriendFromParty,
  onToast,
}) => {
  // Lobby configuration
  const [mode, setMode] = useState<PartyMode>('mixed');
  const [specialty, setSpecialty] = useState<PartySpecialty>(0);
  const [durationSec, setDurationSec] = useState<PartyDurationSec>(180);

  // Room prep modals
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [joinedWaitingRoom, setJoinedWaitingRoom] = useState<WaitingPartyRoom | null>(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [roomCode, setRoomCode] = useState('8429');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [seatedBotIds, setSeatedBotIds] = useState<string[]>(['bot-xiaoman', 'bot-cola']);
  const [lobbyBubbleStep, setLobbyBubbleStep] = useState(0);

  // Live match state
  const [stage, setStage] = useState<PartyStage>('lobby');

  // Cycle live interactive bubbles around the multiplayer terminal in lobby
  useEffect(() => {
    if (stage !== 'lobby') return;
    const tid = window.setInterval(() => {
      setLobbyBubbleStep((s) => (s + 1) % 4);
    }, 2400);
    return () => window.clearInterval(tid);
  }, [stage]);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [globalTimeLeft, setGlobalTimeLeft] = useState<number>(180);
  const [roundNo, setRoundNo] = useState(0);
  const [question, setQuestion] = useState<PartyRoundQuestion>(() => buildPartyQuestion(0, 'mixed', 0));
  const [roundTimeLeft, setRoundTimeLeft] = useState<number>(20);
  const [players, setPlayers] = useState<PartyPlayer[]>([]);
  const [broadcast, setBroadcast] = useState('闭门鉴定局已开桌，全员准备出招！');
  const [reactionBubble, setReactionBubble] = useState<{ text: string; sender: string; id: number } | null>(null);
  const [addedFriendIds, setAddedFriendIds] = useState<string[]>([]);

  // Per-question interactive input states
  const [q1Order, setQ1Order] = useState<Q1Item[]>(Q1_INITIAL_SHUFFLED);
  const [draggingId, setDraggingId] = useState<Q1Item['id'] | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const q1ListRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef(0);
  const dragCurrentIdxRef = useRef(-1);

  const [q2Guess, setQ2Guess] = useState(1100);
  const [textAnswer, setTextAnswer] = useState('');
  const [q5Input, setQ5Input] = useState('');
  const [q5Matches, setQ5Matches] = useState<{ canonical: string; points: 10 | 20 }[]>([]);
  const [q5Feedback, setQ5Feedback] = useState<string | null>(null);

  const roundResolvedRef = useRef<number>(-1);
  const revealTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  // Hide top & bottom nav bars during active match or room modals
  useEffect(() => {
    const active = stage !== 'lobby' || showInviteModal || showJoinModal;
    onGameActiveChange(active);
    return () => onGameActiveChange(false);
  }, [stage, showInviteModal, showJoinModal, onGameActiveChange]);

  useEffect(() => {
    if (!autoJoinRoomId) return;
    const room = WAITING_PARTY_ROOMS.find((r) => r.id === autoJoinRoomId);
    if (room) {
      setJoinedWaitingRoom(room);
      setRoomCode(room.code);
      setMode(room.mode);
      setSpecialty(room.specialty);
      setDurationSec(room.durationSec);
      setSeatedBotIds(room.botIds);
      setShowInviteModal(true);
      onToast(`已加入房间 #${room.code}（${room.modeLabel} · ${room.durationLabel}）`);
    }
    onConsumeAutoJoinRoom?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoJoinRoomId]);

  const sortedPlayers = useMemo(
    () => [...players].sort((a, b) => b.score - a.score || (a.isMe ? -1 : 1)),
    [players]
  );

  const mePlayer = useMemo(() => players.find((p) => p.isMe), [players]);
  const bots = useMemo(() => players.filter((p) => !p.isMe), [players]);

  const popReaction = (text: string, sender: string) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setReactionBubble({ text, sender, id: Date.now() });
    bubbleTimerRef.current = window.setTimeout(() => setReactionBubble(null), 2100);
  };

  const resetInputsForQuestion = (q: PartyRoundQuestion) => {
    setQ1Order(q.q1Items || Q1_INITIAL_SHUFFLED);
    setDraggingId(null);
    setDragOffsetY(0);
    setQ2Guess(q.q2TruePrice ? Math.round((q.q2TruePrice + 40) / 10) * 10 : 1100);
    setTextAnswer('');
    setQ5Input('');
    setQ5Matches([]);
    setQ5Feedback(null);
  };

  const startMatch = () => {
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    const initialBots = ALL_PARTY_BOTS.filter((b) => seatedBotIds.includes(b.id));
    const activeBots = initialBots.length > 0 ? initialBots : [DEFAULT_PARTY_BOTS[0], DEFAULT_PARTY_BOTS[1]];
    const initPlayers: PartyPlayer[] = [
      {
        id: 'me',
        name: myName,
        shortName: '你',
        avatarSeed: myAvatarSeed,
        isMe: true,
        isFriend: true,
        score: 0,
        locked: false,
        lastAnswer: '',
        lastPoints: 0,
        q2Points: 0,
        q4Points: 0,
        q5Points: 0,
      },
      ...activeBots.map((b) => ({
        ...b,
        score: 0,
        locked: false,
        lastAnswer: '',
        lastPoints: 0,
        q2Points: 0,
        q4Points: 0,
        q5Points: 0,
      })),
    ];

    const firstQ = buildPartyQuestion(0, mode, specialty);
    roundResolvedRef.current = -1;
    setPlayers(initPlayers);
    setGlobalTimeLeft(durationSec);
    setRoundNo(0);
    setQuestion(firstQ);
    setRoundTimeLeft(firstQ.limitSec);
    resetInputsForQuestion(firstQ);
    setBroadcast(`房号 ${roomCode} 已开局！第 1 轮开始`);
    setShowInviteModal(false);
    setShowJoinModal(false);
    setShowExitConfirm(false);
    setAddedFriendIds([]);
    setStage('playing');
  };

  // Global match countdown
  useEffect(() => {
    if (stage !== 'playing' && stage !== 'reveal') return;
    if (globalTimeLeft <= 0) {
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
      setStage('summary');
      return;
    }
    const tid = window.setTimeout(() => setGlobalTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearTimeout(tid);
  }, [stage, globalTimeLeft]);

  // Simulate bots locking in during each round
  useEffect(() => {
    if (stage !== 'playing') return;
    const timers: number[] = [];
    bots.forEach((bot, idx) => {
      if (bot.locked) return;
      const delayMs = question.qType === 4 ? 12000 + idx * 4500 : 3200 + idx * 2400;
      const tid = window.setTimeout(() => {
        const sim = simulateBotRoundAnswer(bot.id, question.qType, roundNo);
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === bot.id
              ? { ...p, locked: true, lastAnswer: sim.answer, lastPoints: sim.points }
              : p
          )
        );
        setBroadcast(sim.broadcast || `${bot.shortName}刚刚锁定了答案！`);
      }, delayMs);
      timers.push(tid);
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, roundNo, question.qType]);

  // Round countdown timer
  useEffect(() => {
    if (stage !== 'playing') return;
    if (roundTimeLeft <= 0) {
      finalizeRound(true);
      return;
    }
    const tid = window.setTimeout(() => setRoundTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearTimeout(tid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, roundTimeLeft, roundNo]);

  // When ALL players lock in early -> compress countdown immediately into 2s reveal!
  useEffect(() => {
    if (stage !== 'playing' || players.length === 0) return;
    const allLocked = players.every((p) => p.locked);
    if (allLocked && roundResolvedRef.current !== roundNo) {
      finalizeRound(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [players, stage, roundNo]);

  const handleLockMyAnswer = () => {
    if (mePlayer?.locked) return;
    const res = scorePartyQuestion(question, {
      q1Order,
      q2Guess,
      textAnswer,
      q5Matches,
    });

    setPlayers((prev) =>
      prev.map((p) => {
        if (p.isMe) {
          return {
            ...p,
            locked: true,
            lastAnswer: res.userAnswerSummary,
            lastPoints: res.points,
          };
        }
        return p;
      })
    );
    setBroadcast(`你已锁定答案，等待其他买手亮牌…`);

    // Speed up remaining unlocked bots so solo play feels snappy & responsive (within ~0.8s)
    window.setTimeout(() => {
      setPlayers((prev) =>
        prev.map((p) => {
          if (p.isMe || p.locked) return p;
          const sim = simulateBotRoundAnswer(p.id, question.qType, roundNo);
          return { ...p, locked: true, lastAnswer: sim.answer, lastPoints: sim.points };
        })
      );
    }, 650);
  };

  const finalizeRound = (fromTimeout: boolean) => {
    if (roundResolvedRef.current === roundNo) return;
    roundResolvedRef.current = roundNo;

    // Ensure everyone (including player if timeout) has their round answer scored & added to total
    const myRes = !mePlayer?.locked
      ? scorePartyQuestion(question, { q1Order, q2Guess, textAnswer, q5Matches })
      : null;

    setPlayers((prev) =>
      prev.map((p) => {
        let pts = p.lastPoints;
        let ans = p.lastAnswer;
        if (p.isMe && myRes) {
          pts = myRes.points;
          ans = myRes.userAnswerSummary;
        } else if (!p.isMe && !p.locked) {
          const sim = simulateBotRoundAnswer(p.id, question.qType, roundNo);
          pts = sim.points;
          ans = sim.answer;
        }
        return {
          ...p,
          locked: true,
          lastAnswer: ans,
          lastPoints: pts,
          score: p.score + pts,
          q2Points: question.qType === 1 ? Math.max(p.q2Points, pts) : p.q2Points,
          q4Points: question.qType === 3 ? Math.max(p.q4Points, pts) : p.q4Points,
          q5Points: question.qType === 4 ? Math.max(p.q5Points, pts) : p.q5Points,
        };
      })
    );

    if (question.qType === 1) {
      setBroadcast('@可乐加冰 估价偏高，全场可点「💸冤种」调侃！');
    } else if (fromTimeout) {
      setBroadcast('时间到！全员亮牌结算本轮积分');
    } else {
      setBroadcast('全员提前锁单！立即亮牌结算积分');
    }

    setStage('reveal');
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    revealTimerRef.current = window.setTimeout(() => {
      if (globalTimeLeft <= 2) {
        setStage('summary');
        return;
      }
      const nextRound = roundNo + 1;
      const nextQ = buildPartyQuestion(nextRound, mode, specialty);
      setRoundNo(nextRound);
      setQuestion(nextQ);
      setRoundTimeLeft(nextQ.limitSec);
      resetInputsForQuestion(nextQ);
      setPlayers((prev) => prev.map((p) => ({ ...p, locked: false, lastAnswer: '', lastPoints: 0 })));
      setBroadcast(`第 ${nextRound + 1} 轮开始 · 全员同步作答！`);
      setStage('playing');
    }, 2200);
  };

  // Q1 Pure Pointer Drag-to-Reorder
  const handleQ1PointerDown = (e: React.PointerEvent<HTMLDivElement>, id: Q1Item['id'], idx: number) => {
    if (mePlayer?.locked) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(id);
    setDragOffsetY(0);
    dragStartYRef.current = e.clientY;
    dragCurrentIdxRef.current = idx;
  };

  const handleQ1PointerMove = (e: React.PointerEvent<HTMLDivElement>, id: Q1Item['id']) => {
    if (draggingId !== id || mePlayer?.locked) return;
    const dy = e.clientY - dragStartYRef.current;
    const firstRow = q1ListRef.current?.children[0] as HTMLElement | undefined;
    const rowPitch = firstRow ? firstRow.getBoundingClientRect().height + 6 : 44;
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

  // Q5 Blitz add brand
  const handleQ5Add = () => {
    if (mePlayer?.locked) return;
    const raw = q5Input.trim();
    if (!raw) return;
    const hit = matchQ5ShoeBrand(raw);
    if (!hit) {
      setQ5Feedback(`「${raw}」未命中词库`);
      setQ5Input('');
      return;
    }
    if (q5Matches.some((m) => m.canonical === hit.canonical)) {
      setQ5Feedback(`「${hit.canonical}」已入账`);
      setQ5Input('');
      return;
    }
    setQ5Matches((prev) => [{ canonical: hit.canonical, points: hit.points }, ...prev]);
    setQ5Feedback(`+${hit.points} PTS · ${hit.canonical}`);
    setQ5Input('');
  };

  const modeTitle =
    mode === 'mixed' ? '全能混合积分战' : `${PARTY_SPECIALTIES[specialty].label}积分战`;

  const q5CurrentPts = q5Matches.reduce((a, b) => a + b.points, 0);

  const LOBBY_BUBBLES = [
    { who: '林小满', text: '等开局' },
    { who: '可乐加冰', text: '在挑题' },
    { who: '陆野', text: '等拉人' },
  ];

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${
        stage === 'lobby' ? 'bg-[#FAFAFC]' : 'bg-[#3B3960]'
      }`}
    >
      {/* Full-Bleed After-Hours Pixel Appraisal Club Background (Active Gameplay & Summary Only!) */}
      {stage !== 'lobby' && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="./stickers/party-boutique-bg.jpg"
            alt="闭门买手鉴定局"
            className="w-full h-full object-cover"
          />
          <div
            style={{
              background:
                'linear-gradient(180deg, rgba(24,22,46,0.28) 0%, rgba(255,255,255,0) 24%, rgba(255,255,255,0) 76%, rgba(24,22,46,0.34) 100%)',
            }}
            className="absolute inset-0"
          />
        </div>
      )}

      {/* ==================== STAGE 1: PARTY LOBBY (Hero Big Card + 2 Waiting Room Big Cards, Vertical Snap) ==================== */}
      {stage === 'lobby' && (
        <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-[#FAFAFC]">
          {/* Card 0: Party Hero Big Card */}
          <section className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]">
          {/* Rounded Big Card with Light Creamy Apricot-Peach Radial Sky */}
          <div
            style={{
              background: 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #FFF4EC 52%, #FFE5D6 100%)',
            }}
            className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(125,72,56,0.08)] flex flex-col overflow-hidden"
          >
            {/* Upper Stage: z-0 'Party' Watermark -> z-10 Enlarged 3D Clay Console Overlapping Lower Half of Watermark */}
            <div className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-end pb-6 px-2">
              {/* Layer 1 (z-0): Giant Vertical-Gradient Background Word 'Party' (Aligned to Living @ 23%) */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage: 'linear-gradient(180deg, rgba(240,148,122,0.30) 0%, rgba(240,148,122,0.05) 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  fontSize: '112px',
                }}
                className="pointer-events-none absolute top-[23%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
              >
                Party
              </div>

              {/* Surrounding Live Buyer Avatars + Dynamic Floating Bubbles (Hugging Enlarged & Raised Console) */}
              {/* Upper-Left Small Ambient Avatar: 冷面阿哲 */}
              <div className="pointer-events-none absolute top-[32%] left-[9%] z-20">
                <UserAvatar seed="冷面阿哲" alt="冷面阿哲" className="w-6 h-6 ring-[1.5px] ring-white shadow-xs opacity-90" />
              </div>

              {/* Mid-Left Avatar + Bubble Above: 林小满 */}
              <div className="absolute top-[43%] left-[8px] z-20 flex flex-col items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold shadow-xs border transition-all duration-300 ${
                    lobbyBubbleStep % 3 === 0
                      ? 'bg-white border-[#F08A6E]/45 text-[#B95238] scale-105'
                      : 'bg-white/90 border-white text-[#6A524A]'
                  }`}
                >
                  {LOBBY_BUBBLES[0].text}
                </span>
                <div className="relative">
                  <UserAvatar seed="林小满" alt="林小满" className="w-8 h-8 ring-2 ring-white shadow-sm" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34A873] ring-[1.5px] ring-white" />
                </div>
              </div>

              {/* Upper-Right Avatar + Bubble Above: 可乐加冰 */}
              <div className="absolute top-[31%] right-[8px] z-20 flex flex-col items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold shadow-xs border transition-all duration-300 ${
                    lobbyBubbleStep % 3 === 1
                      ? 'bg-white border-[#F08A6E]/45 text-[#B95238] scale-105'
                      : 'bg-white/90 border-white text-[#6A524A]'
                  }`}
                >
                  {LOBBY_BUBBLES[1].text}
                </span>
                <div className="relative">
                  <UserAvatar seed="可乐加冰" alt="可乐加冰" className="w-8 h-8 ring-2 ring-white shadow-sm" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34A873] ring-[1.5px] ring-white" />
                </div>
              </div>

              {/* Mid-Right Avatar + Bubble Above: 陆野 */}
              <div className="absolute top-[55%] right-[8px] z-20 flex flex-col items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold shadow-xs border transition-all duration-300 ${
                    lobbyBubbleStep % 3 === 2
                      ? 'bg-white border-[#F08A6E]/45 text-[#B95238] scale-105'
                      : 'bg-white/90 border-white text-[#6A524A]'
                  }`}
                >
                  {LOBBY_BUBBLES[2].text}
                </span>
                <div className="relative">
                  <UserAvatar seed="陆野" alt="陆野" className="w-8 h-8 ring-2 ring-white shadow-sm" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34A873] ring-[1.5px] ring-white" />
                </div>
              </div>

              {/* Layer 2 (z-10): Enlarged Center 3D Clay Cream & Peach Multiplayer Console Overlapping Lower Half of Party */}
              <div className="relative z-10 flex flex-col items-center w-full">
                <div className="relative w-[334px] max-w-[98%] animate-sticker-float">
                  <img
                    src="./stickers/party-crt-3d.png"
                    alt="闭门买手鉴定局终端"
                    className="w-full h-auto block pointer-events-none select-none drop-shadow-[0_12px_20px_rgba(145,86,66,0.16)]"
                  />

                  {/* Overlay 1: Top Ticket Stub Content */}
                  <div
                    style={{ left: '35.5%', top: '2.2%', width: '29%', height: '8.5%' }}
                    className="pointer-events-none absolute flex flex-col items-center justify-center px-1"
                  >
                    <div className="font-mono text-[7px] font-black tracking-[0.06em] text-[#5C443B] leading-none">
                      TAGLESS PARTY
                    </div>
                    <div className="w-full border-t border-dashed border-[#C9B3A6]/70 my-[2px]" />
                    <div className="flex items-center justify-center gap-2 text-[#7A5E53]">
                      <Tag className="w-[8px] h-[8px]" />
                      <Users className="w-[8px] h-[8px]" />
                      <User className="w-[8px] h-[8px]" />
                    </div>
                  </div>

                  {/* Overlay 2: Dark Espresso CRT Screen Content (Pure Visual) */}
                  <div
                    style={{ left: '28%', top: '24%', width: '44%', height: '39%' }}
                    className="pointer-events-none absolute flex flex-col items-center justify-center text-center px-1.5"
                  >
                    <div className="font-mono text-[13.5px] font-black tracking-[0.06em] text-[#FFF6F0] drop-shadow-[0_0_8px_rgba(255,180,145,0.55)] leading-tight whitespace-nowrap">
                      TAGLESS PARTY
                    </div>
                    <div className="text-[9.5px] font-semibold text-[#F6D6C7] tracking-[0.03em] mt-1 whitespace-nowrap">
                      闭门鉴定局 · 限时积分战
                    </div>
                  </div>

                  {/* Overlay 3: Purely Decorative Retro Mechanical Keycap Texture (Non-Interactive) */}
                  <div
                    aria-hidden="true"
                    style={{ left: '25.8%', top: '73.2%', width: '48.4%', height: '13.6%' }}
                    className="pointer-events-none absolute flex flex-col justify-between gap-[4px] px-1.5 py-[2px]"
                  >
                    <div className="grid grid-cols-7 gap-[3.5px] flex-1">
                      <span className="col-span-2 rounded-[5px] bg-[#F5C0AC]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1.5px_0_#D8A28E]" />
                      <span className="rounded-[5px] bg-[#FAF2E7] shadow-[inset_0_1px_0_#FFFFFF,0_1.5px_0_#D8C8B8]" />
                      <span className="rounded-[5px] bg-[#FAF2E7] shadow-[inset_0_1px_0_#FFFFFF,0_1.5px_0_#D8C8B8]" />
                      <span className="rounded-[5px] bg-[#FAF2E7] shadow-[inset_0_1px_0_#FFFFFF,0_1.5px_0_#D8C8B8]" />
                      <span className="col-span-2 rounded-[5px] bg-[#F2E5D5] shadow-[inset_0_1px_0_#FFFFFF,0_1.5px_0_#D2C1B0]" />
                    </div>
                    <div className="grid grid-cols-7 gap-[3.5px] flex-1">
                      <span className="rounded-[5px] bg-[#F2E5D5] shadow-[inset_0_1px_0_#FFFFFF,0_1.5px_0_#D2C1B0]" />
                      <span className="col-span-4 rounded-[5px] bg-[#FAF2E7] shadow-[inset_0_1px_0_#FFFFFF,0_1.5px_0_#D8C8B8]" />
                      <span className="col-span-2 rounded-[5px] bg-[#F5C0AC]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_1.5px_0_#D8A28E]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Low-Amplitude Pastel Peach-Coral Wave */}
            <div className="relative shrink-0">
              <svg
                viewBox="0 0 360 32"
                preserveAspectRatio="none"
                className="block w-full h-[26px] -mb-[1px]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="partyPeachWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EC876B" />
                    <stop offset="100%" stopColor="#F5A187" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z"
                  fill="#FAD0C2"
                  fillOpacity="0.65"
                />
                <path
                  d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z"
                  fill="url(#partyPeachWaveGrad)"
                />
              </svg>

              <div
                style={{ background: 'linear-gradient(90deg, #EC876B 0%, #F5A187 100%)' }}
                className="px-5 pt-2.5 pb-5"
              >
                <h2 className="font-display text-[19px] font-black text-white tracking-[-0.015em] truncate">
                  闭门买手鉴定局
                </h2>
                <p className="mt-1 text-[13px] font-medium text-white/90 truncate">
                  限时积分战 · 2–6人同局
                </p>
              </div>
            </div>
          </div>

          {/* Bottom 1:1 Dual Pill Buttons: Left 输入房号加入 + Right 邀请开房 */}
          <div className="mt-3 flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setJoinCodeInput('');
                setShowJoinModal(true);
              }}
              className="flex-1 h-[50px] rounded-full bg-[#ECECE8] hover:bg-[#E4E4DF] text-[#2E313B] font-display text-[15px] font-bold inline-flex items-center justify-center gap-1.5 active:scale-97 transition-all"
            >
              <KeyRound className="w-4 h-4 text-[#7C5A50]" />
              <span>输入房号加入</span>
            </button>
            <button
              onClick={() => {
                setJoinedWaitingRoom(null);
                setRoomCode('8429');
                setSeatedBotIds(['bot-xiaoman', 'bot-cola']);
                setShowInviteModal(true);
              }}
              className="flex-1 h-[50px] rounded-full bg-[#F08A6E] hover:bg-[#E67E61] text-white font-display text-[15px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_10px_22px_rgba(240,138,110,0.28)] active:scale-97 transition-all"
            >
              <Users className="w-4 h-4" />
              <span>邀请开房</span>
            </button>
          </div>
        </section>

          {/* Card 1 & Card 2: Active Waiting Room Big Cards (Consistent Soft Peach/Apricot Aesthetic, Zero White-Box Nesting) */}
          {WAITING_PARTY_ROOMS.map((room) => {
            const roomBots = room.botIds
              .map((id) => ALL_PARTY_BOTS.find((b) => b.id === id))
              .filter((b): b is (typeof ALL_PARTY_BOTS)[number] => Boolean(b));
            const openSlots = Math.max(0, room.maxSeats - roomBots.length);
            const isPeach = room.palette === 'peach';

            return (
              <section
                key={room.id}
                className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
              >
                <div
                  style={{
                    background: isPeach
                      ? 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #FFF4EC 52%, #FFE5D6 100%)'
                      : 'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #FFF6EE 52%, #FCE8D5 100%)',
                  }}
                  className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(125,72,56,0.08)] flex flex-col overflow-hidden"
                >
                  {/* Upper Clean Stage: Watermark at z-0, Room Info & Seated Avatars directly on Sky Canvas */}
                  <div className="relative flex-1 w-full overflow-hidden flex flex-col px-5 pt-5 pb-3">
                    {/* Giant Vertical-Gradient Watermark */}
                    <div
                      aria-hidden="true"
                      style={{
                        backgroundImage: isPeach
                          ? 'linear-gradient(180deg, rgba(240,148,122,0.26) 0%, rgba(240,148,122,0.04) 100%)'
                          : 'linear-gradient(180deg, rgba(230,150,108,0.26) 0%, rgba(230,150,108,0.04) 100%)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                        fontSize: '100px',
                      }}
                      className="pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                    >
                      {room.watermark}
                    </div>

                    {/* Top Metadata Row: Live Status + Room Code & Occupancy */}
                    <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-extrabold text-[#6E493E] tracking-wide">
                        <span className="w-2 h-2 rounded-full bg-[#34A873] animate-pulse" />
                        <span>等待中 · #{room.code}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EC876B]/14 text-[#C2593E] text-[11px] font-extrabold tabular-nums">
                        {roomBots.length}/{room.maxSeats} 人在房
                      </span>
                    </div>

                    {/* Center Foreground: Seated Player Avatars + Clean Mode & Duration Specs */}
                    <div className="relative z-10 flex-1 flex flex-col justify-center gap-7 pt-4">
                      {/* Player Seats Row (2-4 Circular Avatars + Open Slot Indicators) */}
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

                        {Array.from({ length: openSlots }).map((_, idx) => (
                          <div key={`open-${idx}`} className="flex flex-col items-center gap-1.5 w-[64px]">
                            <div className="w-14 h-14 rounded-full border-[1.8px] border-dashed border-[#EC876B]/45 bg-white/40 flex items-center justify-center text-[#C86C52] font-display text-[18px] font-bold">
                              +
                            </div>
                            <span className="text-[11px] font-semibold text-[#9C7D72]">空位</span>
                          </div>
                        ))}
                      </div>

                      {/* Clean Hairline Spec Strip (Core Values Only — Zero Redundant Copy) */}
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

                  {/* Bottom Low-Amplitude Pastel Wave */}
                  <div className="relative shrink-0">
                    <svg
                      viewBox="0 0 360 32"
                      preserveAspectRatio="none"
                      className="block w-full h-[26px] -mb-[1px]"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id={`waitWave-${room.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor={isPeach ? '#EC876B' : '#E6966C'} />
                          <stop offset="100%" stopColor={isPeach ? '#F5A187' : '#F2B18C'} />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z"
                        fill={isPeach ? '#FAD0C2' : '#F7D7C0'}
                        fillOpacity="0.65"
                      />
                      <path
                        d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z"
                        fill={`url(#waitWave-${room.id})`}
                      />
                    </svg>

                    <div
                      style={{
                        background: isPeach
                          ? 'linear-gradient(90deg, #EC876B 0%, #F5A187 100%)'
                          : 'linear-gradient(90deg, #E6966C 0%, #F2B18C 100%)',
                      }}
                      className="px-5 pt-2.5 pb-5"
                    >
                      <h2 className="font-display text-[19px] font-black text-white tracking-[-0.015em] truncate">
                        {room.title}
                      </h2>
                      <p className="mt-1 text-[13px] font-medium text-white/90 truncate">{room.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Single Full-Width Primary Button Below Waiting Room Big Card */}
                <div className="mt-3 shrink-0">
                  <button
                    onClick={() => {
                      setJoinedWaitingRoom(room);
                      setRoomCode(room.code);
                      setMode(room.mode);
                      setSpecialty(room.specialty);
                      setDurationSec(room.durationSec);
                      setSeatedBotIds(room.botIds);
                      setShowInviteModal(true);
                      onToast(`已加入房间 #${room.code}（${room.modeLabel} · ${room.durationLabel}）`);
                    }}
                    className="w-full h-[50px] rounded-full bg-[#F08A6E] hover:bg-[#E67E61] text-white font-display text-[15px] font-extrabold shadow-[0_10px_22px_rgba(240,138,110,0.3)] active:scale-97 transition-all"
                  >
                    加入游戏
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* ==================== STAGE 2 & 3: LIVE SYNCED PARTY GAME ==================== */}
      {(stage === 'playing' || stage === 'reveal') && (
        <>
          {/* Top Bar (Safely below iOS Status Bar) */}
          <div className="absolute top-[46px] left-3.5 right-3.5 z-40 flex items-center justify-between gap-2">
            <button
              onClick={() => setShowExitConfirm(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/86 backdrop-blur-xl border border-white shadow-sm text-[12px] font-bold text-[#1E2235] active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.4} />
              <span>退出</span>
            </button>

            <div className="px-3 py-1.5 rounded-full bg-white/88 backdrop-blur-xl border border-white shadow-sm font-mono text-[11.5px] font-extrabold text-[#1E2235] tabular-nums inline-flex items-center gap-1.5">
              <span className={globalTimeLeft <= 15 ? 'text-[#E53E70] animate-pulse' : 'text-[#5358D6]'}>
                ⏱ {formatClock(globalTimeLeft)}
              </span>
              <span className="text-[#8E94A4]">·</span>
              <span className="font-display text-[11px] font-bold text-[#1E2235] truncate max-w-[120px]">
                {modeTitle}
              </span>
            </div>
          </div>

          {/* Real-Time Pixel Leaderboard Strip */}
          <div className="absolute top-[86px] left-3.5 right-3.5 z-30">
            <div className="rounded-full bg-white/88 backdrop-blur-xl border border-white shadow-sm px-2 py-1 flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar">
              {sortedPlayers.map((p, idx) => {
                const isLeader = idx === 0 && p.score > 0;
                return (
                  <div
                    key={p.id}
                    className={`flex-1 min-w-0 rounded-full px-2 py-1 flex items-center justify-center gap-1.5 transition-all duration-300 ${
                      p.isMe
                        ? 'bg-[#5358D6] text-white shadow-xs'
                        : 'bg-transparent text-[#1E2235]'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <UserAvatar seed={p.avatarSeed} alt={p.name} className="w-6 h-6 ring-1 ring-white" />
                      {isLeader && (
                        <Crown
                          className="w-3.5 h-3.5 text-[#F59E0B] fill-[#FBBF24] absolute -top-2 -right-1 drop-shadow-xs"
                          strokeWidth={2.2}
                        />
                      )}
                    </div>
                    <span className="font-display text-[11.5px] font-extrabold truncate">{p.shortName}</span>
                    <span className="font-mono text-[12px] font-black tabular-nums">{p.score}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Synchronized Question Card OR 2-Second All-Reveal Card */}
          <div className="absolute top-[134px] inset-x-3.5 z-30">
            <div
              key={`party-round-${roundNo}-${stage}`}
              className="animate-audit-card-pop rounded-[20px] bg-[#FFFDF7] border-[2.5px] border-[#5358D6] shadow-[0_14px_32px_rgba(24,26,64,0.28)] p-4 space-y-3"
            >
              {stage === 'reveal' ? (
                /* 2-Second All-Player Reveal Card */
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#5358D6] font-display text-[11px] font-extrabold">
                      全员亮牌 · 第 {roundNo + 1} 轮结算
                    </span>
                    <span className="font-mono text-[10.5px] font-bold text-[#646A78]">即将进入下一题…</span>
                  </div>

                  <div className="space-y-1.5">
                    {players.map((p) => (
                      <div
                        key={p.id}
                        className={`rounded-[12px] px-3 py-2 flex items-center justify-between gap-2 border ${
                          p.isMe
                            ? 'bg-[#EEF0FF] border-[#5358D6]/35'
                            : 'bg-[#F7F5EE] border-[#34385A]/10'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <UserAvatar seed={p.avatarSeed} alt={p.name} className="w-7 h-7 ring-1 ring-white" />
                          <div className="min-w-0">
                            <div className="text-[12px] font-extrabold text-[#1E2235] truncate">
                              {p.shortName}
                              <span className="ml-1.5 font-normal text-[#555A70]">{p.lastAnswer || '未作答'}</span>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 font-mono text-[12px] font-black tabular-nums px-2 py-0.5 rounded-full ${
                            p.lastPoints >= 60
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : p.lastPoints > 0
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#FEE2E2] text-[#DC2626]'
                          }`}
                        >
                          +{p.lastPoints}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Active Synchronized Question */
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[11.5px] font-extrabold text-[#5358D6]">
                      Q{question.qType + 1} · {PARTY_SPECIALTIES[question.qType].short}
                    </span>
                    <span
                      className={`font-mono text-[11.5px] font-black tabular-nums px-2 py-0.5 rounded-full ${
                        roundTimeLeft <= 5 ? 'bg-[#FDF2F5] text-[#E53E70] animate-pulse' : 'bg-[#EEF0FF] text-[#5358D6]'
                      }`}
                    >
                      本题 {roundTimeLeft}s
                    </span>
                  </div>

                  <h3 className="font-display text-[14.5px] font-black text-[#181B32] leading-snug">
                    {question.title}
                  </h3>

                  {/* Q1 Pure Drag Sort */}
                  {question.qType === 0 && (
                    <div className="space-y-2">
                      <div className="text-[11px] text-[#7A8099]">按住卡片上下拖拽排序（从高到低）</div>
                      <div ref={q1ListRef} className="space-y-1.5 relative">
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
                                transform: isDragging ? `translateY(${dragOffsetY}px) scale(1.03)` : 'translateY(0)',
                                transition: isDragging
                                  ? 'box-shadow 140ms ease'
                                  : 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                              }}
                              className={`relative rounded-[11px] px-3 py-1.5 flex items-center justify-between border ${
                                isDragging
                                  ? 'z-20 bg-white border-[#5358D6] shadow-md cursor-grabbing'
                                  : 'z-10 bg-white/90 border-[#34385A]/15 cursor-grab'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-5 h-5 rounded-full bg-[#1E2235] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="text-[12.5px] font-bold text-[#1E2235] truncate">
                                  {item.id}. {item.name}
                                </span>
                              </div>
                              <GripVertical className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                            </div>
                          );
                        })}
                      </div>
                      <button
                        onClick={handleLockMyAnswer}
                        disabled={mePlayer?.locked}
                        className="w-full h-10 rounded-[10px] bg-[#5358D6] disabled:bg-[#34A873] text-white font-display text-[13.5px] font-extrabold active:scale-98"
                      >
                        {mePlayer?.locked ? '已锁定答案 ✓' : '锁定排序'}
                      </button>
                    </div>
                  )}

                  {/* Q2 Resale Price Slider */}
                  {question.qType === 1 && (
                    <div className="space-y-2.5">
                      <div className="rounded-[14px] bg-[#F3F4FA] px-3.5 py-2.5 text-center space-y-2">
                        <div className="font-display text-[28px] font-black text-[#5358D6] tabular-nums leading-none">
                          ¥{q2Guess.toLocaleString()}
                        </div>
                        <input
                          type="range"
                          min={200}
                          max={question.q2RetailPrice || 1800}
                          step={10}
                          disabled={mePlayer?.locked}
                          value={q2Guess}
                          onChange={(e) => setQ2Guess(Number(e.target.value))}
                          className="w-full accent-[#5358D6] cursor-pointer h-2"
                        />
                        <div className="flex justify-between font-mono text-[10px] text-[#646A78] tabular-nums">
                          <span>¥200</span>
                          <span>¥{Math.round(((question.q2RetailPrice || 1800) + 200) / 2)}</span>
                          <span>¥{(question.q2RetailPrice || 1800).toLocaleString()}</span>
                        </div>
                      </div>
                      <button
                        onClick={handleLockMyAnswer}
                        disabled={mePlayer?.locked}
                        className="w-full h-10 rounded-[10px] bg-[#5358D6] disabled:bg-[#34A873] text-white font-display text-[13.5px] font-extrabold active:scale-98"
                      >
                        {mePlayer?.locked ? '已锁定估价 ✓' : '锁定答案'}
                      </button>
                    </div>
                  )}

                  {/* Q3 & Q4 Text Input (Single Placeholder Example!) */}
                  {(question.qType === 2 || question.qType === 3) && (
                    <div className="flex gap-2">
                      <input
                        value={textAnswer}
                        disabled={mePlayer?.locked}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleLockMyAnswer()}
                        placeholder={question.placeholder}
                        className="flex-1 h-10 px-3 rounded-[10px] bg-white border-[1.5px] border-[#5358D6]/50 text-[14px] font-bold text-[#1E2235] focus:outline-none focus:border-[#5358D6]"
                      />
                      <button
                        onClick={handleLockMyAnswer}
                        disabled={mePlayer?.locked}
                        className="px-4 h-10 rounded-[10px] bg-[#5358D6] disabled:bg-[#34A873] text-white font-display text-[13px] font-extrabold shrink-0 active:scale-95"
                      >
                        {mePlayer?.locked ? '已锁定 ✓' : '锁定答案'}
                      </button>
                    </div>
                  )}

                  {/* Q5 30s Shoe Brand Blitz (Uncapped!) */}
                  {question.qType === 4 && (
                    <div className="space-y-2">
                      <div className="min-h-[48px] max-h-[76px] overflow-y-auto no-scrollbar rounded-[12px] bg-[#F3F4FA] p-2 flex flex-wrap gap-1.5 content-start">
                        {q5Matches.length === 0 ? (
                          <span className="text-[11px] text-[#8E94A4] m-auto">大众 +10 · 小众 +20 · 上不封顶</span>
                        ) : (
                          q5Matches.map((m) => (
                            <span
                              key={m.canonical}
                              className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                                m.points === 20 ? 'bg-[#5358D6] text-white' : 'bg-[#DCF3E6] text-[#1E7A50]'
                              }`}
                            >
                              {m.canonical} +{m.points}
                            </span>
                          ))
                        )}
                      </div>
                      {q5Feedback && (
                        <div className="text-[10.5px] font-bold text-[#5358D6] text-center">{q5Feedback}</div>
                      )}
                      <div className="flex gap-1.5">
                        <input
                          value={q5Input}
                          disabled={mePlayer?.locked}
                          onChange={(e) => setQ5Input(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleQ5Add()}
                          placeholder="示例：萨洛蒙"
                          className="flex-1 h-9 px-3 rounded-[10px] bg-white border border-[#5358D6]/50 text-[13px] font-bold text-[#1E2235] focus:outline-none focus:border-[#5358D6]"
                        />
                        <button
                          onClick={handleQ5Add}
                          disabled={mePlayer?.locked}
                          className="px-3 h-9 rounded-[10px] bg-[#5358D6] text-white text-[12px] font-bold inline-flex items-center gap-1"
                        >
                          <CornerDownLeft className="w-3 h-3" />
                          <span>+{q5CurrentPts}</span>
                        </button>
                        <button
                          onClick={handleLockMyAnswer}
                          disabled={mePlayer?.locked}
                          className="px-2.5 h-9 rounded-[10px] bg-[#1E2235] text-white text-[11.5px] font-bold"
                        >
                          锁单
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Live Teammate Lock Status Strip */}
                  <div className="pt-1.5 border-t border-dashed border-[#DCD7C9] flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                      {bots.map((b) => (
                        <span key={b.id} className="whitespace-nowrap">
                          <span className="text-[#555A70]">{b.shortName}: </span>
                          {b.locked ? (
                            <span className="text-[#059669] font-bold">已锁定 ✓</span>
                          ) : (
                            <span className="text-[#5358D6]">输入中...</span>
                          )}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-[#8E94A4] shrink-0">R{roundNo + 1}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Center Retro CRT Broadcast Monitor on Table + Floating Reaction Bubble */}
          <div className="absolute inset-x-0 bottom-[82px] z-20 flex flex-col items-center pointer-events-none">
            {reactionBubble && (
              <div
                key={reactionBubble.id}
                className="mb-2 animate-bounce px-3 py-1 rounded-full bg-[#FFFDF7] border-[2px] border-[#34385A] shadow-md font-display text-[12px] font-extrabold text-[#181B32]"
              >
                {reactionBubble.text}
              </div>
            )}

            <div className="w-[230px] rounded-[14px] bg-[#F2ECE1] border-[2.5px] border-[#34385A] p-2 shadow-[0_8px_18px_rgba(20,22,52,0.28)]">
              <div className="rounded-[9px] bg-[#646AE2] border-[1.5px] border-[#2A2E6E] p-1">
                <div className="rounded-[6px] bg-[#141A2E] px-3 py-2.5 min-h-[70px] flex items-center justify-center text-center crt-scanlines">
                  <p className="font-display text-[12px] font-bold text-[#E2F1FF] leading-snug line-clamp-2">
                    {broadcast}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 4 Quick Reaction Sticker Pills */}
          <div className="absolute bottom-[20px] inset-x-3.5 z-30 grid grid-cols-4 gap-2">
            {PARTY_REACTIONS.map((rx) => (
              <button
                key={rx.id}
                onClick={() => popReaction(`${rx.emoji} ${rx.label}！`, '你')}
                className={`h-10 rounded-full border-[1.5px] shadow-md font-display text-[12px] font-extrabold flex items-center justify-center gap-1 active:scale-90 transition-transform ${rx.bg}`}
              >
                <span>{rx.emoji}</span>
                <span>{rx.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* ==================== STAGE 4: ENDGAME 「鉴定局结算小票」 ==================== */}
      {stage === 'summary' && (
        <div className="absolute inset-0 z-40 bg-[#14162E]/50 backdrop-blur-xs flex items-center justify-center px-5">
          <div className="animate-receipt-print w-full max-w-[322px] drop-shadow-[0_18px_36px_rgba(14,16,42,0.35)]">
            {/* Top Sawtooth Tear Edge */}
            <svg viewBox="0 0 322 9" preserveAspectRatio="none" className="block w-full h-[9px]" aria-hidden="true">
              <path
                d="M 1 9 L 1 7.5 L 11 1.5 L 21 7.5 L 31 1.5 L 41 7.5 L 51 1.5 L 61 7.5 L 71 1.5 L 81 7.5 L 91 1.5 L 101 7.5 L 111 1.5 L 121 7.5 L 131 1.5 L 141 7.5 L 151 1.5 L 161 7.5 L 171 1.5 L 181 7.5 L 191 1.5 L 201 7.5 L 211 1.5 L 221 7.5 L 231 1.5 L 241 7.5 L 251 1.5 L 261 7.5 L 271 1.5 L 281 7.5 L 291 1.5 L 301 7.5 L 311 1.5 L 321 7.5 L 321 9 Z"
                fill="#FFFDF7"
              />
            </svg>

            <div className="bg-[#FFFDF7] border-x-[2px] border-b-[2px] border-[#2D3154] rounded-b-[18px] px-5 py-4 space-y-3.5">
              <div className="text-center pb-2.5 border-b border-dashed border-[#DCD7C9]">
                <div className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#646A78]">
                  ROOM #{roomCode} · {modeTitle}
                </div>
                <div className="font-display text-[18px] font-black text-[#181B32] mt-0.5">
                  鉴定局结算小票
                </div>
              </div>

              {/* Final Ranked Players */}
              <div className="space-y-2">
                {sortedPlayers.map((p, idx) => {
                  const tag = getPartyHighlightTag(p, idx);
                  const alreadyAdded = p.isFriend || addedFriendIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className={`rounded-[14px] p-2.5 flex items-center justify-between gap-2 border ${
                        idx === 0
                          ? 'bg-[#EEF0FF] border-[#5358D6]/35'
                          : 'bg-[#F7F5EE] border-[#2D3154]/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[12px] font-black text-[#5358D6] w-4 text-center">
                          {idx === 0 ? '👑' : `#${idx + 1}`}
                        </span>
                        <UserAvatar seed={p.avatarSeed} alt={p.name} className="w-9 h-9 ring-2 ring-white" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-display text-[13px] font-extrabold text-[#181B32] truncate">
                              {p.isMe ? '你' : p.name}
                            </span>
                            <span className="font-mono text-[12px] font-black text-[#5358D6] tabular-nums">
                              {p.score} PTS
                            </span>
                          </div>
                          <div className="text-[10.5px] font-semibold text-[#5B6078]">{tag}</div>
                        </div>
                      </div>

                      {!p.isMe && (
                        <button
                          onClick={() => {
                            if (alreadyAdded) return;
                            setAddedFriendIds((prev) => [...prev, p.id]);
                            onAddFriendFromParty({
                              name: p.name,
                              avatarSeed: p.avatarSeed,
                              highlightTag: tag,
                              score: p.score,
                              roomCode,
                            });
                          }}
                          disabled={alreadyAdded}
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 transition-all ${
                            alreadyAdded
                              ? 'bg-[#ECFDF5] text-[#059669]'
                              : 'bg-[#5358D6] text-white active:scale-95'
                          }`}
                        >
                          {alreadyAdded ? <Check className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                          <span>{alreadyAdded ? '已加好友' : '+ 好友'}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Actions */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => setStage('lobby')}
                  className="h-11 rounded-full bg-[#F3F1EA] border border-[#2D3154]/15 text-[#181B32] font-display text-[13.5px] font-bold active:scale-97"
                >
                  返回大厅
                </button>
                <button
                  onClick={startMatch}
                  className="h-11 rounded-full bg-[#5358D6] text-white font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1 shadow-[0_8px_18px_rgba(83,88,214,0.28)] active:scale-97"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>再来一局</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 1: INVITE ROOM CONFIG & PREP ==================== */}
      {showInviteModal && (
        <div
          onClick={() => setShowInviteModal(false)}
          className="absolute inset-0 z-[70] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[344px] max-h-[86dvh] rounded-[26px] bg-[#FFFBF7] border border-[#EED8CC] shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Modal Header */}
            <div
              style={{ background: 'linear-gradient(90deg, #EC876B 0%, #F5A187 100%)' }}
              className="px-5 py-3.5 flex items-center justify-between shrink-0"
            >
              <div>
                <div className="font-display text-[15.5px] font-extrabold text-white leading-tight">
                  {joinedWaitingRoom ? `已加入房间 · #${joinedWaitingRoom.code}` : '邀请开房 · 房间配置'}
                </div>
                <div className="text-[11px] text-white/85 font-medium mt-0.5">
                  {joinedWaitingRoom
                    ? `已带入 ${joinedWaitingRoom.modeLabel} · ${joinedWaitingRoom.durationLabel}，随时开局`
                    : '自由选择题型与对局时长，邀请好友同题 PK'}
                </div>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                aria-label="关闭"
                className="w-7 h-7 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 space-y-4 overflow-y-auto no-scrollbar">
              {/* 1. Question Mode Config */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-extrabold text-[#2D221E]">题型选择</span>
                  <span className="text-[11px] text-[#9A7F74] font-medium">
                    {mode === 'mixed' ? '5 种题型循环轮换' : `固定 ${PARTY_SPECIALTIES[specialty].label}`}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ['mixed', '全能混合', '5 题全能挑战'],
                      ['single', '单题专场', '指定单一题型'],
                    ] as const
                  ).map(([k, label, sub]) => {
                    const active = mode === k;
                    return (
                      <button
                        key={k}
                        onClick={() => setMode(k)}
                        className={`rounded-[16px] px-3 py-2.5 text-left border transition-all active:scale-98 ${
                          active
                            ? 'bg-[#FFF1EA] border-[#EC876B] shadow-[0_4px_12px_rgba(236,135,107,0.16)]'
                            : 'bg-white border-[#EFE3DC] hover:border-[#E5C9BC]'
                        }`}
                      >
                        <div
                          className={`font-display text-[13.5px] font-extrabold ${
                            active ? 'text-[#C85A3F]' : 'text-[#2D221E]'
                          }`}
                        >
                          {label}
                        </div>
                        <div className="text-[10.5px] text-[#8E756B] mt-0.5">{sub}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Spacious 5 Specialty Pills when 单题专场 is active */}
                {mode === 'single' && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {PARTY_SPECIALTIES.map((sp) => {
                      const active = specialty === sp.qType;
                      return (
                        <button
                          key={sp.qType}
                          onClick={() => setSpecialty(sp.qType)}
                          className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold border transition-all active:scale-95 ${
                            active
                              ? 'bg-[#EC876B] border-[#EC876B] text-white shadow-xs'
                              : 'bg-white border-[#EAE0DA] text-[#665047] hover:border-[#EC876B]/50'
                          }`}
                        >
                          {sp.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Match Duration Config */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-extrabold text-[#2D221E]">对局时长</span>
                  <span className="text-[11px] text-[#9A7F74] font-medium">限时累计总分决胜</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      [90, '90秒'],
                      [180, '3分钟'],
                      [300, '5分钟'],
                    ] as const
                  ).map(([sec, label]) => {
                    const active = durationSec === sec;
                    return (
                      <button
                        key={sec}
                        onClick={() => setDurationSec(sec)}
                        className={`h-10 rounded-[14px] font-display text-[13px] font-extrabold border transition-all active:scale-97 ${
                          active
                            ? 'bg-[#EC876B] border-[#EC876B] text-white shadow-[0_4px_12px_rgba(236,135,107,0.24)]'
                            : 'bg-white border-[#EFE3DC] text-[#4E3D36] hover:border-[#E5C9BC]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. 4-Digit Room Code + Copy Invite */}
              <div className="rounded-[18px] bg-[#FFF3EC] border border-[#F3D2C3] p-3 flex items-center justify-between">
                <div>
                  <div className="text-[10.5px] font-semibold text-[#8C6D62]">
                    4 位房间号 · {modeTitle}
                  </div>
                  <div className="font-mono text-[25px] font-black tracking-[0.18em] text-[#D8694C] leading-tight">
                    {roomCode}
                  </div>
                </div>
                <button
                  onClick={() => {
                    const text = `来拆签闭门买手鉴定局 PK！房号 ${roomCode}（${modeTitle} · ${
                      durationSec === 90 ? '90秒' : `${durationSec / 60}分钟`
                    }）👉 https://genki-life.github.io/tagless/?room=${roomCode}`;
                    navigator.clipboard?.writeText(text).catch(() => {});
                    onToast(`已复制房号 ${roomCode} 邀请链接`);
                  }}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#EC876B]/35 text-[#C85A3F] text-[11.5px] font-bold inline-flex items-center gap-1 shadow-xs active:scale-95"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>复制邀请</span>
                </button>
              </div>

              {/* 4. Seated Players & One-Tap AI Friend Toggle */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-extrabold text-[#2D221E]">已入座买手（{1 + seatedBotIds.length} 人）</span>
                  <span className="text-[10.5px] text-[#9A7F74]">点击可拉入/移出好友</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {/* Me */}
                  <div className="rounded-[14px] bg-[#FFF1EA] border border-[#EC876B]/45 p-2 flex flex-col items-center gap-1">
                    <UserAvatar seed={myAvatarSeed} alt={myName} className="w-9 h-9 ring-2 ring-white" />
                    <span className="text-[10.5px] font-extrabold text-[#C85A3F]">
                      {joinedWaitingRoom ? '你(已加入)' : '你(房主)'}
                    </span>
                  </div>

                  {/* Selectable AI Friends (Show joined room's players or default bots) */}
                  {(joinedWaitingRoom
                    ? ALL_PARTY_BOTS.filter((b) => joinedWaitingRoom.botIds.includes(b.id))
                    : DEFAULT_PARTY_BOTS
                  ).map((bot) => {
                    const seated = seatedBotIds.includes(bot.id);
                    return (
                      <button
                        key={bot.id}
                        onClick={() =>
                          setSeatedBotIds((prev) =>
                            prev.includes(bot.id) ? prev.filter((id) => id !== bot.id) : [...prev, bot.id]
                          )
                        }
                        className={`rounded-[14px] p-2 flex flex-col items-center gap-1 border transition-all active:scale-95 ${
                          seated
                            ? 'bg-white border-[#EC876B]/40 shadow-xs'
                            : 'bg-[#F5F1EE] border-dashed border-[#D6C6BD] opacity-60'
                        }`}
                      >
                        <UserAvatar seed={bot.avatarSeed} alt={bot.name} className="w-9 h-9 ring-2 ring-white" />
                        <span className="text-[10.5px] font-bold text-[#2D221E] truncate max-w-full">
                          {seated ? bot.shortName : `+${bot.shortName}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Primary Action Button */}
              <button
                onClick={startMatch}
                className="w-full h-11 rounded-full bg-[#EC876B] hover:bg-[#E47A5D] text-white font-display text-[15px] font-extrabold shadow-[0_8px_20px_rgba(236,135,107,0.34)] active:scale-98 transition-all"
              >
                {joinedWaitingRoom ? '开始鉴定战' : '创建房间并开始'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 2: JOIN BY ROOM CODE ==================== */}
      {showJoinModal && (
        <div
          onClick={() => setShowJoinModal(false)}
          className="absolute inset-0 z-[70] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[300px] rounded-[24px] bg-[#FFFBF7] border border-[#EED8CC] p-4 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[15px] font-black text-[#2D221E]">输入 4 位房号加入</span>
              <button
                onClick={() => setShowJoinModal(false)}
                className="w-7 h-7 rounded-full bg-[#F5EFEA] text-[#6A524A] flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              value={joinCodeInput}
              maxLength={4}
              onChange={(e) => setJoinCodeInput(e.target.value.replace(/\D/g, ''))}
              placeholder="例如：8429"
              className="w-full h-12 px-4 rounded-[14px] bg-white border-[1.5px] border-[#EC876B]/45 font-mono text-[22px] font-black tracking-[0.25em] text-center text-[#2D221E] focus:outline-none focus:border-[#EC876B]"
            />
            <button
              onClick={() => {
                const code = joinCodeInput.length === 4 ? joinCodeInput : '8429';
                setRoomCode(code);
                setShowJoinModal(false);
                setShowInviteModal(true);
                onToast(`已进入房号 ${code}`);
              }}
              className="w-full h-11 rounded-full bg-[#EC876B] text-white font-display text-[14px] font-extrabold shadow-[0_8px_18px_rgba(236,135,107,0.3)] active:scale-98"
            >
              加入鉴定局
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODAL 3: EXIT CONFIRM ==================== */}
      {showExitConfirm && (
        <div
          onClick={() => setShowExitConfirm(false)}
          className="absolute inset-0 z-[70] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[290px] rounded-[22px] bg-white p-4 space-y-3 shadow-2xl text-center"
          >
            <div className="font-display text-[16px] font-black text-[#181B32]">离开当前鉴定局？</div>
            <p className="text-[12px] text-[#646A78]">可以选择提前看本局结算小票，或直接退回 Party 大厅。</p>
            <div className="space-y-2 pt-1">
              <button
                onClick={() => {
                  setShowExitConfirm(false);
                  setStage('summary');
                }}
                className="w-full h-10 rounded-full bg-[#5358D6] text-white font-display text-[13px] font-bold"
              >
                提前结算看小票
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="h-9 rounded-full bg-[#F5F5F7] text-[#181B32] text-[12.5px] font-bold"
                >
                  继续答题
                </button>
                <button
                  onClick={() => {
                    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
                    setShowExitConfirm(false);
                    setStage('lobby');
                  }}
                  className="h-9 rounded-full bg-[#FDF2F5] text-[#E53E70] text-[12.5px] font-bold"
                >
                  退出大厅
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
