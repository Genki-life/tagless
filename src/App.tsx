import React, { useEffect, useRef, useState } from 'react';
import { Compass, MessageCircle, User, Plus, RotateCcw, X } from 'lucide-react';
import {
  ChatThread,
  CommentMessage,
  CommentReplyTarget,
  FeedCard,
  FeedFilter,
  HistoryDiveCard,
  MainTab,
  RadarCandidate,
  RarityResult,
  UserProfile,
  ViewMode,
} from './types';
import {
  INITIAL_FEEDS,
  INITIAL_HISTORY_DIVES,
  INITIAL_RADAR,
  INITIAL_THREADS,
  INITIAL_USER,
} from './data/seedData';
import { generateSimulatedReply } from './utils/scoring';
import { initialCollapsedThreads } from './utils/comments';
import { HOME_FEED_START_SLOT_ID } from './utils/feedOrder';
import { AuditMatchPeer, AuditSessionResult } from './data/dailyAuditData';
import { FeedView } from './components/FeedView';
import { DailyDiveDrawer } from './components/DailyDiveDrawer';
import { ScorecardModal } from './components/ScorecardModal';
import type { CommentDraft } from './components/PostCommentBar';
import { DetailModal } from './components/DetailModal';
import { PublishModal } from './components/PublishModal';
import { PublishArcPicker, type PublishChoice } from './components/PublishArcPicker';
import { MessagesView } from './components/MessagesView';
import { BombPartyModal } from './components/BombPartyModal';
import { OpenProfile, useProfileNavigation } from './utils/profileNavigation';
import { guestQuizScores, type GuestQuizScore } from './data/guestQuizScores';
import { GuestProfile, PersonPageHeader, ProfilePageFrame } from './components/PersonPage';
import { ProfileView } from './components/ProfileView';
import { PanoramaView } from './components/PanoramaView';
import { UserAvatar } from './components/UserAvatar';
import { UrgentWishBanner, UrgentWishNotice } from './components/UrgentWishBanner';

const STORAGE_KEY = 'deepchoice_v4_local_state';
const MAIN_TABS = [
  ['explore', '探索', Compass],
  ['messages', '消息', MessageCircle],
  ['profile', '我的', User],
] as const;

interface PersistedState {
  cards: FeedCard[];
  threads: ChatThread[];
  radar: RadarCandidate[];
  historyDives: HistoryDiveCard[];
  user: UserProfile;
  diveResult: RarityResult | null;
  auditSession?: AuditSessionResult | null;
  partyScores?: GuestQuizScore[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as PersistedState;
      // Merge demo additions by ID so cached replies and their like states survive upgrades.
      for (const card of saved.cards) {
        const seedCard = INITIAL_FEEDS.find(seed => seed.id === card.id);
        if (!seedCard) continue;
        if (card.comments.length === 0) card.comments = [...seedCard.comments];
        for (const comment of card.comments) {
          const seed = seedCard.comments.find(item => item.id === comment.id);
          if (!seed) continue;
          comment.location ??= seed.location;
          if (seed.replies?.length) {
            const existing = comment.replies ?? [];
            const missing = seed.replies.filter(reply => !existing.some(item => item.id === reply.id));
            if (missing.length) comment.replies = [...missing, ...existing];
          }
        }
      }
      return saved;
    }
  } catch {
    // fallback
  }
  return {
    cards: INITIAL_FEEDS,
    threads: INITIAL_THREADS,
    radar: INITIAL_RADAR,
    historyDives: INITIAL_HISTORY_DIVES,
    user: INITIAL_USER,
    diveResult: null,
  };
}

export const App: React.FC = () => {
  const [initial] = useState(loadState);
  const { pages, push, back } = useProfileNavigation();
  const visiting = pages.length > 0;
  const urlScreen = new URLSearchParams(window.location.search).get('screen');
  const [viewMode, setViewMode] = useState<ViewMode>(urlScreen === 'panorama' ? 'panorama' : 'single');
  const [mainTab, setMainTab] = useState<MainTab>(
    urlScreen === 'messages' || urlScreen === 'dm'
      ? 'messages'
      : urlScreen === 'profile'
      ? 'profile'
      : 'explore'
  );
  const [feedFilter, setFeedFilter] = useState<FeedFilter>(
    urlScreen === 'audit'
      ? 'audit'
      : urlScreen === 'party'
      ? 'party'
      : urlScreen === 'receipt'
      ? 'receipt'
      : 'all'
  );
  const [activeCardIdx, setActiveCardIdx] = useState(urlScreen === 'party' ? 4 : 0);
  const [feedScrollTargetId, setFeedScrollTargetId] = useState<string | null>(null);
  const viewedFeedSlotId = useRef(HOME_FEED_START_SLOT_ID);
  const publishAnchorId = useRef<string | null>(null);

  const [cards, setCards] = useState<FeedCard[]>(initial.cards);
  const [collapsedThreads, setCollapsedThreads] = useState(() => initialCollapsedThreads(initial.cards));
  const [threads, setThreads] = useState<ChatThread[]>(initial.threads);
  const [radar, setRadar] = useState<RadarCandidate[]>(initial.radar);
  const [historyDives, setHistoryDives] = useState<HistoryDiveCard[]>(initial.historyDives);
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [diveResult, setDiveResult] = useState<RarityResult | null>(initial.diveResult);
  const [partyScores, setPartyScores] = useState<GuestQuizScore[]>(initial.partyScores ?? []);
  const [auditSession, setAuditSession] = useState<AuditSessionResult | null>(initial.auditSession || null);
  const [auditResetEpoch, setAuditResetEpoch] = useState(0);
  const [isAuditPlaying, setIsAuditPlaying] = useState(false);

  // Overlays & Active selections
  const [showDiveDrawer, setShowDiveDrawer] = useState(urlScreen === 'dive_drawer');
  const [showScorecard, setShowScorecard] = useState(false);
  const [detailCardId, setDetailCardId] = useState<string | null>(
    urlScreen === 'detail' ? 'card-wish-headphones' : null
  );
  const [publishPicker, setPublishPicker] = useState<{ choice: PublishChoice; animateOnOpen: boolean } | null>(
    urlScreen === 'picker' ? { choice: 'wish', animateOnOpen: true } : null
  );
  const [publishShell, setPublishShell] = useState<'wish' | 'pk' | 'receipt' | null>(
    urlScreen === 'publish' ? 'wish' : null
  );
  const [publishTopicTag, setPublishTopicTag] = useState<string | null>(null);
  const [showBombParty, setShowBombParty] = useState(urlScreen === 'bomb');
  const [showReceiptVictims, setShowReceiptVictims] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    urlScreen === 'dm' ? 'dm-xiaoman' : null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [urgentBannerVisible, setUrgentBannerVisible] = useState(false);
  const [urgentNotice, setUrgentNotice] = useState<UrgentWishNotice | null>(null);
  const [phoneScale, setPhoneScale] = useState(1);

  // Demo trigger: show global urgent wish top banner 3s after every page load/refresh
  useEffect(() => {
    const targetWish =
      cards.find((c) => c.id === 'card-wish-headphones') ||
      cards.find((c) => c.type === 'wish') ||
      cards[0];
    if (!targetWish) return;

    const timer = window.setTimeout(() => {
      setUrgentNotice({
        cardId: targetWish.id,
        author: targetWish.author,
        avatarSeed: targetWish.author || targetWish.authorChar,
        title: targetWish.title,
      });
      setUrgentBannerVisible(true);
    }, 3000);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth < 640) {
        setPhoneScale(1);
        return;
      }
      const availH = window.innerHeight - 84;
      const availW = window.innerWidth - 32;
      const s = Math.min(1, availH / 844, availW / 390);
      setPhoneScale(Math.max(0.55, Number(s.toFixed(3))));
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  useEffect(() => {
    try {
      const payload: PersistedState = { cards, threads, radar, historyDives, user, diveResult, auditSession, partyScores };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [cards, threads, radar, historyDives, user, diveResult, auditSession, partyScores]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('tagless_audit_progress_v1');
    localStorage.removeItem('tagless_audit_peer_match_v2');
    setCards(INITIAL_FEEDS);
    setCollapsedThreads(initialCollapsedThreads(INITIAL_FEEDS));
    setThreads(INITIAL_THREADS);
    setRadar(INITIAL_RADAR);
    setHistoryDives(INITIAL_HISTORY_DIVES);
    setUser(INITIAL_USER);
    setDiveResult(null);
    setAuditSession(null);
    setPartyScores([]);
    setAuditResetEpoch((n) => n + 1);
    setIsAuditPlaying(false);
    setActiveCardIdx(0);
    setFeedScrollTargetId(null);
    viewedFeedSlotId.current = HOME_FEED_START_SLOT_ID;
    publishAnchorId.current = null;
    setFeedFilter('all');
    setDetailCardId(null);
    setActiveThreadId(null);
    setShowDiveDrawer(false);
    setShowScorecard(false);
    setPublishPicker(null);
    setPublishShell(null);
    setPublishTopicTag(null);
    setShowBombParty(false);
    setUrgentBannerVisible(false);
    setMainTab('explore');
    showToast('已重置为初始演示状态');
  };

  const filteredCards = cards.filter((c) => {
    if (feedFilter === 'all' || feedFilter === 'audit') return true;
    return c.type === feedFilter;
  });

  const detailCard = detailCardId ? cards.find((c) => c.id === detailCardId) || null : null;
  const totalUnread = threads.reduce((acc, t) => acc + t.unread, 0);

  // Vote in-place (投票不秒切原则)
  const handleVote = (cardId: string, vote: 'buy' | 'skip') => {
    setCards((prev) =>
      prev.map((c) => {
        if (c.id !== cardId) return c;
        const already = c.userVote;
        if (already === vote) return c;
        const buyVotes = c.buyVotes + (vote === 'buy' ? 1 : already === 'buy' ? -1 : 0);
        const skipVotes = c.skipVotes + (vote === 'skip' ? 1 : already === 'skip' ? -1 : 0);
        const hasMe = c.avatars.some((a) => a.char === user.avatarChar);
        const nextAvatars = hasMe
          ? c.avatars.map((a) => (a.char === user.avatarChar ? { ...a, stance: vote } : a))
          : [...c.avatars.slice(0, 4), { char: user.avatarChar, bg: '#111318', text: '#FFFFFF', stance: vote }];
        return { ...c, buyVotes, skipVotes, userVote: vote, avatars: nextAvatars };
      })
    );
    setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 10 }));
    showToast(vote === 'buy' ? '已盖「准」章 · +10 清醒值' : '已拆签 · +10 清醒值');
  };

  const handleToggleGroupStance = (cardId: string) => {
    const target = cards.find((c) => c.id === cardId);
    if (!target) return;
    handleVote(cardId, target.userVote === 'buy' ? 'skip' : 'buy');
  };

  const handleResonateReceipt = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) =>
        c.id === cardId && !c.userResonated
          ? { ...c, resonateCount: (c.resonateCount || 412) + 1, userResonated: true }
          : c
      )
    );
    setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 10 }));
    setShowReceiptVictims(true);
    showToast('共鸣成功！找到同款踩坑冤种 +10 清醒值');
  };

  const handleDiveSubmit = (res: RarityResult) => {
    setDiveResult(res);
    setShowDiveDrawer(false);
    setUser((u) => ({
      ...u,
      clarityPoints: u.clarityPoints + res.points,
      maxDepth: Math.max(u.maxDepth, res.depthMeters),
      totalDiveKm: Number((u.totalDiveKm + res.depthMeters / 1000).toFixed(1)),
    }));
    setHistoryDives((prev) => [
      {
        id: `hd-today-${Date.now()}`,
        dateLabel: '今日',
        category: '居家家电',
        depthMeters: res.depthMeters,
        percentileText: res.percentileText,
        percentileNum: res.percentileNum,
        rankTitle: res.rankTitle,
        tier: res.tier,
        surfaceColor: '#EBF0FC',
      },
      ...prev,
    ]);
    showToast(`下潜 ${res.depthMeters.toLocaleString()}m · +${res.points} 清醒值`);
  };

  const handleCopyEmojiCard = () => {
    if (!diveResult) return;
    const tierIcon: Record<string, string> = {
      plankton: '🫧',
      too_clever: '🤡',
      schooler: '🐟',
      rare: '🦑',
      deep_cut: '🏮',
      krillion: '🌟',
    };
    const str = `潜流购物深潜 #042 | ${diveResult.depthMeters.toLocaleString()}m (${diveResult.percentileText}) ${
      tierIcon[diveResult.tier] || '🏮'
    }\n来测测你的消费清醒度比我深几米 👉 deepchoice.app/#invite`;
    navigator.clipboard?.writeText(str).catch(() => {});
    showToast('已复制零剧透战绩串');
  };

  const handleNominateAnswer = () => {
    if (!diveResult || diveResult.nominated) return;
    setDiveResult({ ...diveResult, nominated: true });
    setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 50 }));
    showToast('已提名入库 · 审核奖励 +50 清醒值');
  };

  const openOrCreateDm = (opts: {
    name: string;
    char: string;
    bg: string;
    relationTag: string;
    aiContext: string;
    icebreakers: string[];
    kind?: 'dm' | 'emergency';
  }) => {
    const existing = threads.find((t) => t.title === opts.name && t.kind === (opts.kind || 'dm'));
    const threadId = existing?.id ?? `dm-${Date.now()}`;
    if (existing) {
      setThreads((prev) => prev.map((t) => (t.id === existing.id ? { ...t, unread: 0 } : t)));
    } else {
      const newThread: ChatThread = {
        id: threadId,
        kind: opts.kind || 'dm',
        title: opts.name,
        subtitle: opts.relationTag,
        avatarChar: opts.char,
        avatarBg: opts.bg,
        unread: 0,
        lastTime: '刚刚',
        relationTag: opts.relationTag,
        aiContext: opts.aiContext,
        icebreakers: opts.icebreakers,
        isBuddy: false,
        unrepliedCount: 0,
        partnerReplied: false,
        emergencyMinutesLeft: opts.kind === 'emergency' ? 15 : undefined,
        messages: [
          {
            id: `init-${Date.now()}`,
            sender: 'other',
            senderName: opts.name,
            senderChar: opts.char,
            senderBg: opts.bg,
            text:
              opts.kind === 'emergency'
                ? `你好，我是${opts.name}。把你想买的具体型号、预算和使用频率发我，15 分钟内帮你算出值不值！`
                : `哈喽！看到我们的消费观刚好同频，最近有在纠结什么想拔草的吗？`,
            time: '刚刚',
          },
        ],
      };
      setThreads((prev) => [newThread, ...prev]);
    }
    if (visiting) {
      push({ kind: 'chat', id: threadId });
      return;
    }
    setActiveThreadId(threadId);
    setDetailCardId(null);
    setShowScorecard(false);
    setShowReceiptVictims(false);
    setMainTab('messages');
  };

  const handleOpenGroup = (groupId?: string) => {
    const targetId = groupId || 'grp-headphones';
    setThreads((prev) => prev.map((t) => (t.id === targetId ? { ...t, unread: 0 } : t)));
    if (visiting) {
      push({ kind: 'chat', id: targetId });
      return;
    }
    setDetailCardId(null);
    setMainTab('messages');
    setActiveThreadId(targetId);
  };

  const handleCallEmergency = (card: FeedCard) => {
    if (user.clarityPoints < 20) {
      showToast('清醒值不足 20，参与投票或答题即可赚取');
      return;
    }
    setUser((u) => ({ ...u, clarityPoints: u.clarityPoints - 20 }));
    openOrCreateDm({
      name: '冷面阿哲',
      char: '哲',
      bg: '#111318',
      kind: 'emergency',
      relationTag: `${card.category} 1v1 急诊`,
      aiContext: `15 分钟大额消费急诊：围绕「${card.title} ¥${card.price?.toLocaleString()}」一对一避坑`,
      icebreakers: [`帮我看下「${card.title}」值不值`, '有没有 1/3 价格的硬核平替？'],
    });
    showToast('已消耗 20 清醒值 · 接通数码鉴宝师');
  };

  const handleAddComment = (
    cardId: string,
    payload: CommentDraft,
    target?: CommentReplyTarget
  ) => {
    const now = new Date();
    const message: CommentMessage = {
      id: `cm-${now.getTime()}-${Math.random().toString(36).slice(2, 9)}`,
      author: user.name,
      avatarChar: user.avatarChar,
      content: payload.content,
      likes: target ? 0 : 1,
      time: `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
      location: user.city,
    };
    if (target) {
      const reply = { ...message, replyToId: target.messageId, replyToAuthor: target.author };
      setCards(prev => prev.map(card => card.id !== cardId ? card : {
        ...card,
        comments: card.comments.map(comment => comment.id !== target.rootId ? comment : {
          ...comment, replies: [...(comment.replies ?? []), reply],
        }),
      }));
      showToast('回复已发送');
      return;
    }
    const newComment = {
      ...message, ...payload, avatarBg: '#111318',
      badge: `${user.rankTitle} · 帮省¥${user.helpedSavedAmount.toLocaleString()}`,
    };
    setCards(prev => prev.map(card => card.id === cardId ? { ...card, comments: [newComment, ...card.comments] } : card));
    setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 15 }));
    showToast('审判理由已发布 · +15 清醒值');
  };

  const handleAddAuthorUpdate = (cardId: string, text: string) => {
    setCards((prev) =>
      prev.map((c) =>
        c.id === cardId
          ? { ...c, authorUpdates: [...c.authorUpdates, { id: `u-${Date.now()}`, time: '刚刚', text }] }
          : c
      )
    );
    showToast('已追加作者补充');
  };

  const handleSettleCard = (cardId: string, outcome: 'saved' | 'bought_happy' | 'regret') => {
    const target = cards.find((c) => c.id === cardId);
    const amount = target?.price || 1000;
    const labelMap = {
      saved: `已听劝省下 ¥${amount.toLocaleString()}`,
      bought_happy: '已拔草真香',
      regret: '踩坑预警',
    };
    setCards((prev) =>
      prev.map((c) =>
        c.id === cardId
          ? {
              ...c,
              settlement: { outcome, label: labelMap[outcome], amount, note: '', date: '今日结案' },
            }
          : c
      )
    );
    if (outcome === 'saved') {
      setUser((u) => ({
        ...u,
        clarityPoints: u.clarityPoints + 30,
        helpedSavedAmount: u.helpedSavedAmount + amount,
      }));
      showToast(`已结案省下 ¥${amount.toLocaleString()} · 计入省钱账本`);
    } else {
      setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 20 }));
      showToast('已提交买后结案回执 · +20 清醒值');
    }
  };

  const toggleThread = (cardId: string, commentId: string) => {
    setCollapsedThreads(previous => {
      const collapsed = new Set(previous.get(cardId));
      if (collapsed.has(commentId)) collapsed.delete(commentId);
      else collapsed.add(commentId);
      return new Map(previous).set(cardId, collapsed);
    });
  };

  const handleLikeComment = (cardId: string, rootId: string, replyId?: string) => {
    function toggleLike<T extends CommentMessage>(message: T) {
      return { ...message, liked: !message.liked, likes: message.likes + (message.liked ? -1 : 1) };
    }
    setCards(prev => prev.map(card => card.id !== cardId ? card : {
      ...card,
      comments: card.comments.map(comment => {
        if (comment.id !== rootId) return comment;
        if (!replyId) return toggleLike(comment);
        return { ...comment, replies: comment.replies?.map(r => r.id === replyId ? toggleLike(r) : r) };
      }),
    }));
  };

  const handlePublishCard = (newCard: FeedCard) => {
    const positionedCard = { ...newCard, feedInsertAfterId: publishAnchorId.current ?? viewedFeedSlotId.current };
    setCards((previous) =>
      previous[0]?.type === 'dive'
        ? [previous[0], positionedCard, ...previous.slice(1)]
        : [positionedCard, ...previous]
    );
    publishAnchorId.current = null;
    setPublishShell(null);
    setPublishTopicTag(null);
    setPublishPicker(null);
    setActiveThreadId(null);
    setDetailCardId(null);
    setFeedFilter('all');
    setMainTab('explore');
    setFeedScrollTargetId(newCard.id);
    showToast('发布成功，已定位到新帖');
  };

  const handleAbortWithClarity = (savedAmount: number) => {
    setPublishShell(null);
    setPublishPicker(null);
    setUser((u) => ({
      ...u,
      clarityPoints: u.clarityPoints + 30,
      helpedSavedAmount: u.helpedSavedAmount + savedAmount,
    }));
    showToast(`成功拔草省下 ¥${savedAmount.toLocaleString()} · +30 清醒值`);
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const target = threads.find((t) => t.id === threadId);
    if (!target) return;
    const msgId = `m-${Date.now()}`;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              subtitle: text,
              lastTime: '刚刚',
              unrepliedCount: t.kind === 'dm' && !t.isBuddy && !t.partnerReplied ? t.unrepliedCount + 1 : t.unrepliedCount,
              messages: [
                ...t.messages,
                {
                  id: msgId,
                  sender: 'me',
                  senderName: user.name,
                  senderChar: user.avatarChar,
                  senderBg: '#111318',
                  text,
                  time: '刚刚',
                },
              ],
            }
          : t
      )
    );

    // Simulated natural reply after 800ms (except on 周屿 first 2 msgs so user can test 3-msg guard if desired; replies on 1st for buddies/groups)
    const shouldReplyImmediately = target.isBuddy || target.kind !== 'dm' || target.title !== '周屿';
    if (shouldReplyImmediately) {
      window.setTimeout(() => {
        const reply = generateSimulatedReply(target.title, text);
        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId
              ? {
                  ...t,
                  subtitle: reply,
                  partnerReplied: true,
                  unrepliedCount: 0,
                  messages: [
                    ...t.messages,
                    {
                      id: `r-${Date.now()}`,
                      sender: 'other',
                      senderName: t.kind === 'group' ? '林溪' : t.title,
                      senderChar: t.kind === 'group' ? '溪' : t.avatarChar,
                      senderBg: t.kind === 'group' ? '#F59E3F' : t.avatarBg,
                      text: reply,
                      time: '刚刚',
                    },
                  ],
                }
              : t
          )
        );
      }, 750);
    }
  };

  const handleSendProductCard = (threadId: string, title: string, price: number) => {
    const msgId = `pc-${Date.now()}`;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: msgId,
                  sender: 'me',
                  senderName: user.name,
                  senderChar: user.avatarChar,
                  senderBg: '#111318',
                  richCard: { kind: 'product_vote', title, price },
                  time: '刚刚',
                },
              ],
            }
          : t
      )
    );
    window.setTimeout(() => {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                partnerReplied: true,
                unrepliedCount: 0,
                messages: t.messages.map((m) =>
                  m.id === msgId && m.richCard
                    ? {
                        ...m,
                        richCard: {
                          ...m.richCard,
                          partnerVote: 'skip',
                          partnerReason: `这款实测吃灰率超高！建议先用 ¥89 平替试水，立省 ¥${Math.max(100, price - 89)}。`,
                        },
                      }
                    : m
                ),
              }
            : t
        )
      );
    }, 800);
  };

  const handleSendQuizCard = (threadId: string) => {
    const msgId = `qz-${Date.now()}`;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: msgId,
                  sender: 'me',
                  senderName: user.name,
                  senderChar: user.avatarChar,
                  senderBg: '#111318',
                  richCard: {
                    kind: 'mini_quiz',
                    title: '周末突然多出 ¥500 闲钱，你会？',
                    options: ['存起来等大促再花', '只花 ¥100 吃顿好的，剩下存着', '立刻清掉购物车里的心愿单'],
                  },
                  time: '刚刚',
                },
              ],
            }
          : t
      )
    );
  };

  const handleAnswerQuizCard = (threadId: string, msgId: string, choice: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === msgId && m.richCard
                  ? {
                      ...m,
                      richCard: {
                        ...m.richCard,
                        userChoice: choice,
                        partnerChoice: '只花 ¥100 吃顿好的，剩下存着',
                        matchPct: choice.includes('100') ? 98 : 92,
                      },
                    }
                  : m
              ),
            }
          : t
      )
    );
  };

  const handleSendBuddyInvite = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId && !t.isBuddy
          ? {
              ...t,
              isBuddy: true,
              sharedSaved: (t.sharedSaved || 0) + 500,
              partnerReplied: true,
              unrepliedCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `bd-${Date.now()}`,
                  sender: 'me',
                  senderName: user.name,
                  senderChar: user.avatarChar,
                  senderBg: '#111318',
                  richCard: {
                    kind: 'buddy_invite',
                    title: `邀请 ${t.title} 结为长期消费守门搭子`,
                    accepted: true,
                    savedBonus: 500,
                  },
                  time: '刚刚',
                },
              ],
            }
          : t
      )
    );
    showToast('已互认长期消费守门搭子！');
  };

  const handleRedeem = (item: 'boost' | 'emergency' | 'pk', cost: number) => {
    if (user.clarityPoints < cost) return;
    setUser((u) => ({
      ...u,
      clarityPoints: u.clarityPoints - cost,
      boostCards: u.boostCards + (item === 'boost' ? 1 : 0),
      emergencyTickets: u.emergencyTickets + (item === 'emergency' ? 1 : 0),
      pkCards: u.pkCards + (item === 'pk' ? 1 : 0),
    }));
    showToast(`兑换成功 · 消耗 ${cost} 清醒值`);
  };

  const handleCompleteAuditSession = (sess: AuditSessionResult) => {
    setAuditSession(sess);
    setUser((u) => ({
      ...u,
      clarityPoints: u.clarityPoints + Math.round(sess.totalPoints / 5),
    }));
    showToast(`今日验货入账 ${sess.totalPoints} PTS · ${sess.rankTitle}`);
  };

  const handleNominateAuditAnswer = (_qIndex: number, answerText: string) => {
    setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 50 }));
    showToast(`已提名「${answerText}」入库 · +50 清醒值`);
  };

  const handleChatWithAuditPeer = (peer: AuditMatchPeer, icebreaker: string) => {
    openOrCreateDm({
      name: peer.name,
      char: peer.char,
      bg: peer.bg,
      relationTag: peer.anchorTag,
      aiContext: `#42 每日验货局同温层匹配：${peer.anchorDetail}`,
      icebreakers: peer.icebreakers,
    });
    showToast(`已开启与 ${peer.name} 的 1v1 破冰：${icebreaker.slice(0, 14)}…`);
  };

  const handleAddFriendFromParty = (player: {
    name: string;
    avatarSeed: string;
    highlightTag: string;
    score: number;
    roomCode: string;
  }) => {
    openOrCreateDm({
      name: player.name,
      char: player.name.slice(-1),
      bg: '#98B5FF',
      relationTag: `闭门鉴定局 #${player.roomCode}`,
      aiContext: `你们刚在闭门买手鉴定局 #${player.roomCode} 同局切磋（TA 拿下 ${player.score} PTS · ${player.highlightTag}）`,
      icebreakers: [
        `刚才房号 ${player.roomCode} 鉴定局太好玩了，下次继续开黑！`,
        `你这局拿下「${player.highlightTag}」太稳了，平时买东西也很懂行情吧？`,
      ],
    });
    showToast(`已添加 ${player.name} 为好友并开启 1v1 对话`);
  };

  const isImmersiveExploreTab = feedFilter === 'audit' || feedFilter === 'party' || feedFilter === 'receipt';
  const hideBottomNav = Boolean(activeThreadId || detailCard || publishPicker || publishShell || showBombParty);

  const renderMessages = (threadId: string | null, standalone: boolean) => (
    <MessagesView
      myName={user.name}
      threads={threads}
      radar={radar}
      cards={cards}
      activeThreadId={threadId}
      onSelectThread={(id) => {
        if (id) {
          setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
        }
        if (!standalone) setActiveThreadId(id);
        else if (id) push({ kind: 'chat', id });
        else back();
      }}
      onGreetRadar={(cand) =>
        openOrCreateDm({
          name: cand.name,
          char: cand.char,
          bg: cand.bg,
          relationTag: cand.matchLabel,
          aiContext: cand.aiContext,
          icebreakers: cand.icebreakers,
        })
      }
      onRotateRadar={() => setRadar((prev) => [...prev.slice(1), prev[0]])}
      onSendMessage={handleSendMessage}
      onSendProductCard={handleSendProductCard}
      onSendQuizCard={handleSendQuizCard}
      onAnswerQuizCard={handleAnswerQuizCard}
      onSendBuddyInvite={handleSendBuddyInvite}
      onToggleGroupStance={handleToggleGroupStance}
      onJumpMemberToDm={(name, char, bg, ctx) =>
        openOrCreateDm({
          name,
          char,
          bg,
          relationTag: '同群审批结缘',
          aiContext: `你们在「${ctx}」中一起参与了消费决策`,
          icebreakers: ['刚才看你在群里说的太有道理了！', '平时也经常看二手数码吗？'],
        })
      }
    />
  );

  const renderMyProfile = (standalone: boolean) => (
    <ProfileView
      standalone={standalone}
      user={user}
      historyDives={historyDives}
      myCards={cards.filter((c) => standalone ? c.author === user.name : c.type === 'wish' || c.type === 'pk')}
      watchedCards={cards.filter(c => c.userWatching)}
      buddies={threads.filter((t) => t.isBuddy)}
      onRedeem={handleRedeem}
      onCompleteCategoryQuiz={(cat) => {
        setUser((u) => ({ ...u, clarityPoints: u.clarityPoints + 25 }));
        showToast(`通过「${cat}」认证题包 · +25 清醒值`);
      }}
      onOpenCardDetail={c => standalone ? push({ kind: 'post', id: c.id }) : setDetailCardId(c.id)}
      onOpenBuddyChat={(tid) => {
        if (standalone) push({ kind: 'chat', id: tid });
        else {
          setMainTab('messages');
          setActiveThreadId(tid);
        }
      }}
      onOpenBombParty={() => standalone ? push({ kind: 'party', id: 'bomb' }) : setShowBombParty(true)}
    />
  );

  const renderPost = (card: FeedCard, onClose: () => void) => (
    <DetailModal
      key={card.id}
      card={card}
      onToggleWatch={() => setCards(prev => prev.map(c => c.id === card.id ? {
        ...c,
        userWatching: !c.userWatching,
        watchCount: Math.max(0, (c.watchCount ?? 0) + (c.userWatching ? -1 : 1)),
      } : c))}
      onClose={onClose}
      onOpenGroup={handleOpenGroup}
      onCallEmergency={handleCallEmergency}
      onAddComment={handleAddComment}
      onAddAuthorUpdate={handleAddAuthorUpdate}
      onSettleCard={handleSettleCard}
      collapsedThreads={collapsedThreads.get(card.id)}
      onToggleThread={commentId => toggleThread(card.id, commentId)}
      onLikeComment={handleLikeComment}
    />
  );

  const toggleFollowing = (name: string) => setUser(previous => {
    const names = previous.followingNames ?? [];
    return { ...previous, followingNames: names.includes(name) ? names.filter(item => item !== name) : [...names, name] };
  });

  const profilePages = pages.map((page, index) => {
    const mine = page.id === user.name;
    const card = page.kind === 'post' ? cards.find(item => item.id === page.id) : undefined;
    return (
      <ProfilePageFrame key={`${index}-${page.kind}-${page.id}`} onBack={back} hidden={index < pages.length - 1}>
        <div className="relative flex h-full flex-col">
          {page.kind === 'person' && <>
            <PersonPageHeader title={mine ? '我的个人页' : '个人主页'} onBack={back} />
            {mine ? renderMyProfile(true) : <GuestProfile name={page.id} cards={cards}
              scores={guestQuizScores(page.id, auditSession, partyScores)}
              following={user.followingNames?.includes(page.id) ?? false}
              onToggleFollow={() => toggleFollowing(page.id)}
              onMessage={() => openOrCreateDm({
                name: page.id, char: page.id.slice(-1), bg: '#EAECEF', relationTag: '私聊',
                aiContext: '从个人主页发起的对话', icebreakers: [],
              })}
              onOpenPost={id => push({ kind: 'post', id })} />}
          </>}
          {page.kind === 'post' && (card ? renderPost(card, back) : <PersonPageHeader title="帖子已不存在" onBack={back} />)}
          {page.kind === 'chat' && (threads.some(thread => thread.id === page.id)
            ? renderMessages(page.id, true) : <PersonPageHeader title="会话已不存在" onBack={back} />)}
          {page.kind === 'party' && <BombPartyModal onClose={back} onToast={showToast} />}
        </div>
      </ProfilePageFrame>
    );
  });
  const covered = { inert: visiting ? '' : undefined };

  return (
    <OpenProfile.Provider value={name => push({ kind: 'person', id: name })}>
    <div className="h-screen w-screen overflow-hidden flex flex-col">
      {/* Desktop Top Control Bar (hidden on narrow mobile) */}
      <header {...covered} className="hidden sm:flex items-center justify-between px-6 h-14 bg-white/80 backdrop-blur-md border-b border-black/6 shrink-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#111318] text-white flex items-center justify-center text-[13px] font-bold">
            拆
          </div>
          <span className="text-[15px] font-semibold text-[#111318]">拆签 Tagless</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#F2F4F8] p-1 rounded-full">
            <button
              onClick={() => setViewMode('single')}
              className={`px-3.5 py-1 rounded-full text-[12px] font-medium transition-colors ${
                viewMode === 'single' ? 'bg-[#111318] text-white' : 'text-[#646A78]'
              }`}
            >
              单机
            </button>
            <button
              onClick={() => setViewMode('panorama')}
              className={`px-3.5 py-1 rounded-full text-[12px] font-medium transition-colors ${
                viewMode === 'panorama' ? 'bg-[#111318] text-white' : 'text-[#646A78]'
              }`}
            >
              全景
            </button>
          </div>
          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-[#111318] text-[12px] font-medium inline-flex items-center gap-1 hover:bg-[#F4F5F8]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {viewMode === 'panorama' ? (
        <>
        <div className="contents" {...covered}>
        <PanoramaView
          cards={cards}
          threads={threads}
          historyDives={historyDives}
          user={user}
          onJumpToScreen={(target) => {
            setViewMode('single');
            if (target === 'explore') {
              setMainTab('explore');
              setActiveThreadId(null);
            } else if (target === 'scorecard') {
              setMainTab('explore');
              setActiveCardIdx(0);
              if (diveResult) setShowScorecard(true);
              else setShowDiveDrawer(true);
            } else if (target === 'dm') {
              setMainTab('messages');
              setActiveThreadId('dm-xiaoman');
            } else if (target === 'profile') {
              setMainTab('profile');
              setActiveThreadId(null);
            }
          }}
        />
        </div>
        {visiting && <div className="fixed inset-0 z-[100] bg-white sm:inset-y-8 sm:inset-x-auto sm:left-1/2 sm:w-[390px] sm:-translate-x-1/2 sm:overflow-hidden sm:rounded-[30px] sm:shadow-2xl">{profilePages}</div>}
        </>
      ) : (
        <main className="flex-1 flex items-center justify-center sm:p-3 overflow-hidden">
          {/* Mobile Phone Frame — Strictly locked 390x844 (iPhone 15 Pro) aspect ratio with proportional desktop scaling */}
          <div
            style={
              phoneScale < 1
                ? { transform: `scale(${phoneScale})`, transformOrigin: 'center center' }
                : undefined
            }
            className="w-full h-full sm:w-[390px] sm:h-[844px] sm:shrink-0 bg-white sm:rounded-[46px] sm:shadow-[0_24px_70px_rgba(17,19,24,0.16)] sm:border-[6px] sm:border-white flex flex-col relative overflow-hidden transition-transform duration-150"
          >
            <div className="contents" {...covered}>
            {/* iOS Status Bar — Clean dark text over airy Lumo canvas */}
            <div
              className={`hidden sm:flex items-center justify-between px-7 pt-3 pb-1 text-[12px] font-semibold shrink-0 select-none z-30 text-[#111318] ${
                mainTab === 'explore' ? 'absolute top-0 left-0 right-0 bg-transparent' : 'bg-white'
              }`}
            >
              <span className="tabular-nums">17:28</span>
              <div className="w-24 h-5 rounded-full bg-[#090A0E]" />
              <span className="tabular-nums">5G</span>
            </div>

            {/* Explore Feed — Kept persistently mounted at full frame size so switching tabs back has ZERO remount/layout jitter */}
            <div
              aria-hidden={mainTab !== 'explore'}
              className={`absolute inset-0 flex flex-col overflow-hidden ${
                mainTab === 'explore' ? 'visible opacity-100 pointer-events-auto z-10' : 'invisible opacity-0 pointer-events-none z-0'
              }`}
            >
              <FeedView
                cards={filteredCards}
                filter={feedFilter}
                onFilterChange={setFeedFilter}
                activeIndex={activeCardIdx}
                onIndexChange={setActiveCardIdx}
                onHomeSlotVisible={(slotId) => { viewedFeedSlotId.current = slotId; }}
                scrollTargetCardId={feedScrollTargetId}
                onScrollTargetReached={(index) => {
                  setActiveCardIdx(index);
                  setFeedScrollTargetId(null);
                }}
                diveResult={diveResult}
                auditSession={auditSession}
                auditResetEpoch={auditResetEpoch}
                isAuditPlaying={isAuditPlaying}
                onCompleteAuditSession={handleCompleteAuditSession}
                onResetAuditSession={() => setAuditSession(null)}
                onNominateAuditAnswer={handleNominateAuditAnswer}
                onAuditGameActiveChange={setIsAuditPlaying}
                onChatWithAuditPeer={handleChatWithAuditPeer}
                onCompletePartyQuiz={results => setPartyScores(previous => [...results, ...previous])}
                onAddFriendFromParty={handleAddFriendFromParty}
                myName={user.name}
                myAvatarSeed={user.name || user.avatarChar}
                onToast={showToast}
                onOpenDiveDrawer={() => setShowDiveDrawer(true)}
                onOpenScorecard={() => setShowScorecard(true)}
                onOpenDiveMatches={() => setShowScorecard(true)}
                onOpenDetail={(c) => setDetailCardId(c.id)}
                onVote={handleVote}
                onResonateReceipt={handleResonateReceipt}
                onOpenGroup={handleOpenGroup}
                onOpenParty={() => setShowBombParty(true)}
                onOpenReceiptPublisher={(topicTag) => {
                  publishAnchorId.current = viewedFeedSlotId.current;
                  setPublishTopicTag(topicTag);
                  setPublishShell('receipt');
                }}
                onCallEmergency={handleCallEmergency}
                onQuickChatAuthor={(c) =>
                  openOrCreateDm({
                    name: c.author,
                    char: c.authorChar,
                    bg: c.authorBg,
                    relationTag: '满屏划卡结缘',
                    aiContext: `你在探索流中对 @${c.author} 发起的「${c.title}」产生了兴趣`,
                    icebreakers: [`你好！你那条「${c.title}」最后怎么决定的？`, '我也有同款纠结，聊聊避坑经验！'],
                  })
                }
              />
            </div>

            {mainTab === 'messages' && renderMessages(activeThreadId, false)}

            {mainTab === 'profile' && renderMyProfile(false)}

            {/* Floating Lumo Liquid-Glass Bottom Navigation — z-50, smoothly slides down & hides during active audit/party gameplay */}
            {!hideBottomNav && (
              <div
                className={`absolute bottom-4 left-4 right-4 z-50 flex items-center gap-3 pointer-events-none transition-all duration-300 ${
                  mainTab === 'explore' && isImmersiveExploreTab && isAuditPlaying
                    ? 'translate-y-28 opacity-0'
                    : 'translate-y-0 opacity-100'
                }`}
              >
                <nav
                  className={`flex-1 min-w-0 h-(--dock-height) rounded-full p-1.5 lumo-dock-glass ${
                    mainTab === 'explore' && isImmersiveExploreTab && isAuditPlaying
                      ? 'pointer-events-none'
                      : 'pointer-events-auto'
                  }`}
                >
                  <div className="relative w-full h-full flex items-center">
                    {/* Smooth Sliding Glass Pill Indicator (glides cleanly from active tab to target tab!) */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: `${100 / MAIN_TABS.length}%`,
                        left: `${MAIN_TABS.findIndex(([key]) => key === mainTab) * 100 / MAIN_TABS.length}%`,
                        transition: 'left 360ms cubic-bezier(0.28, 1.14, 0.42, 1)',
                      }}
                      className="pointer-events-none absolute top-0 bottom-0 rounded-full bg-white/95 border border-white shadow-[0_4px_14px_rgba(17,19,24,0.08),inset_0_1px_1px_rgba(255,255,255,1)]"
                    />

                    {MAIN_TABS.map(([tabKey, label, Icon]) => {
                      const active = mainTab === tabKey;
                      return (
                        <button
                          key={tabKey}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => {
                            setMainTab(tabKey);
                            if (tabKey === 'messages') setActiveThreadId(null);
                          }}
                          className={`relative z-10 h-full min-w-0 flex-1 rounded-full flex flex-col items-center justify-center gap-0.5 font-display text-[11px] leading-tight transition-colors duration-[220ms] ${
                            active ? 'text-[#0D0E12] font-bold' : 'text-[#646A78] hover:text-[#0D0E12]'
                          }`}
                        >
                          <span className="relative inline-flex items-center justify-center shrink-0">
                            <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.3 : 2} />
                            {tabKey === 'messages' && totalUnread > 0 && (
                              <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#E35B87] text-white text-[9px] font-bold flex items-center justify-center tabular-nums ring-[1.5px] ring-white shadow-xs">
                                {totalUnread}
                              </span>
                            )}
                          </span>
                          <span className="whitespace-nowrap">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </nav>

                <button
                  onClick={() => {
                    publishAnchorId.current = viewedFeedSlotId.current;
                    setPublishPicker({ choice: 'wish', animateOnOpen: true });
                  }}
                  aria-label="发起消费纠结"
                  className={`size-(--dock-height) rounded-full bg-[#0D0E12] text-white border-2 border-white/85 shadow-[0_12px_28px_rgba(13,14,18,0.22)] flex items-center justify-center shrink-0 active:scale-95 transition-transform ${
                    mainTab === 'explore' && isImmersiveExploreTab && isAuditPlaying
                      ? 'pointer-events-none'
                      : 'pointer-events-auto'
                  }`}
                >
                  <Plus className="w-6 h-6" strokeWidth={2.4} />
                </button>
              </div>
            )}

            {/* Global Floating Urgent Wish Banner (z-65, overlays top without squeezing layout) */}
            <UrgentWishBanner
              notice={urgentNotice}
              visible={urgentBannerVisible}
              durationSec={5}
              onClose={() => setUrgentBannerVisible(false)}
              onOpenCard={(cardId) => {
                setMainTab('explore');
                setActiveThreadId(null);
                setDetailCardId(cardId);
              }}
            />

            {/* Modals & Drawers (Strictly clipped inside the phone frame!) */}
            {showDiveDrawer && (
              <DailyDiveDrawer onClose={() => setShowDiveDrawer(false)} onSubmitResult={handleDiveSubmit} />
            )}

            {showScorecard && diveResult && (
              <ScorecardModal
                result={diveResult}
                onClose={() => setShowScorecard(false)}
                onCopyEmoji={handleCopyEmojiCard}
                onNominate={handleNominateAnswer}
                onOpenMatchChat={(name) => {
                  const cand = radar.find((r) => r.name === name) || radar[0];
                  openOrCreateDm({
                    name: cand.name,
                    char: cand.char,
                    bg: cand.bg,
                    relationTag: cand.matchLabel,
                    aiContext: cand.aiContext,
                    icebreakers: cand.icebreakers,
                  });
                }}
              />
            )}

            {detailCard && renderPost(detailCard, () => setDetailCardId(null))}

            {publishPicker && (
              <PublishArcPicker
                initialChoice={publishPicker.choice}
                animateOnOpen={publishPicker.animateOnOpen}
                onClose={() => setPublishPicker(null)}
                onSelect={(choice) => {
                  setPublishPicker(null);
                  if (choice === 'party') {
                    setShowBombParty(true);
                  } else {
                    setPublishShell(choice);
                  }
                }}
              />
            )}

            {publishShell && (
              <PublishModal
                initialShell={publishShell}
                initialTopicTag={publishTopicTag}
                onBackToPicker={() => {
                  const fromTopic = Boolean(publishTopicTag);
                  setPublishShell(null);
                  setPublishTopicTag(null);
                  if (!fromTopic) {
                    setPublishPicker({ choice: publishShell, animateOnOpen: false });
                  }
                }}
                onClose={() => {
                  setPublishShell(null);
                  setPublishTopicTag(null);
                }}
                onPublish={handlePublishCard}
                onAbortedWithClarity={handleAbortWithClarity}
              />
            )}

            {showBombParty && (
              <BombPartyModal onClose={() => setShowBombParty(false)} onToast={showToast} />
            )}

            {/* Receipt Same-Victim 1v1 Resonance Sheet */}
            {showReceiptVictims && (
              <div className="absolute inset-0 z-50 bg-[#111318]/40 backdrop-blur-xs flex flex-col justify-end">
                <div className="bg-white rounded-t-[28px] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[15px] font-semibold text-[#111318]">同款踩坑冤种 (412人)</div>
                      <div className="text-[12px] text-[#646A78]">选一位同款受害者聊聊平替或闲置妙用</div>
                    </div>
                    <button
                      onClick={() => setShowReceiptVictims(false)}
                      aria-label="关闭同款列表"
                      className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {[
                    { name: '鹿屿', char: '鹿', bg: '#98B5FF', note: '同样拿 1200 洗脸仪刷小白鞋' },
                    { name: '阿野', char: '野', bg: '#F59E3F', note: '账单发起人 · 闲置复盘达人' },
                  ].map((v) => (
                    <div key={v.name} className="p-3 rounded-[18px] bg-[#F6F7FB] flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          seed={v.name || v.char}
                          alt={v.name}
                          className="w-9 h-9 ring-1 ring-black/5"
                        />
                        <div>
                          <div className="text-[13px] font-semibold text-[#111318]">{v.name}</div>
                          <div className="text-[11px] text-[#646A78]">{v.note}</div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          openOrCreateDm({
                            name: v.name,
                            char: v.char,
                            bg: v.bg,
                            relationTag: '同款踩坑破冰',
                            aiContext: '你们在离谱旧账单「花1200买了个刷鞋神器」中产生了同款共鸣',
                            icebreakers: ['哈哈同款冤种报到！你的还在吃灰吗', '你还有什么更离谱的 618 闲置吗'],
                          })
                        }
                        className="px-3 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium"
                      >
                        破冰聊聊
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            </div>
            {profilePages}
            {/* Non-overlapping Top Center Toast */}
            {toast && (
              <div className="absolute top-12 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-full bg-[#111318] text-white text-[12px] font-medium shadow-lg whitespace-nowrap pointer-events-none">
                {toast}
              </div>
            )}
          </div>
        </main>
      )}
    </div>
    </OpenProfile.Provider>
  );
};

export default App;
