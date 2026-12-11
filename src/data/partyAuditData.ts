import {
  AuditQuestionResult,
  matchQ5ShoeBrand,
  Q1_INITIAL_SHUFFLED,
  Q1Item,
  scoreQ1,
  scoreQ2,
  scoreQ3,
  scoreQ4,
} from './dailyAuditData';

export type PartyMode = 'mixed' | 'single';
export type PartySpecialty = 0 | 1 | 2 | 3 | 4;
export type PartyDurationSec = 90 | 180 | 300;

export const PARTY_SPECIALTIES: { qType: PartySpecialty; label: string; short: string; limitSec: number }[] = [
  { qType: 0, label: '排价专场', short: '价格排序', limitSec: 20 },
  { qType: 1, label: '估价专场', short: '拆溢价估价', limitSec: 15 },
  { qType: 2, label: '稀有平替专场', short: '逆向稀有度', limitSec: 25 },
  { qType: 3, label: '老字号比早专场', short: '接力比早', limitSec: 25 },
  { qType: 4, label: '狂飙词库专场', short: '30秒狂飙', limitSec: 30 },
];

export interface PartyPlayer {
  id: string;
  name: string;
  shortName: string;
  avatarSeed: string;
  isMe: boolean;
  isFriend: boolean;
  score: number;
  locked: boolean;
  lastAnswer: string;
  lastPoints: number;
  bestQType?: PartySpecialty;
  q2Points: number;
  q4Points: number;
  q5Points: number;
}

export const DEFAULT_PARTY_BOTS: Omit<PartyPlayer, 'score' | 'locked' | 'lastAnswer' | 'lastPoints' | 'q2Points' | 'q4Points' | 'q5Points'>[] = [
  {
    id: 'bot-xiaoman',
    name: '林小满',
    shortName: '小满',
    avatarSeed: '林小满',
    isMe: false,
    isFriend: true,
  },
  {
    id: 'bot-cola',
    name: '可乐加冰',
    shortName: '可乐',
    avatarSeed: '可乐加冰',
    isMe: false,
    isFriend: false,
  },
  {
    id: 'bot-azhe',
    name: '冷面阿哲',
    shortName: '阿哲',
    avatarSeed: '冷面阿哲',
    isMe: false,
    isFriend: false,
  },
];

export const EXTRA_PARTY_BOTS: Omit<PartyPlayer, 'score' | 'locked' | 'lastAnswer' | 'lastPoints' | 'q2Points' | 'q4Points' | 'q5Points'>[] = [
  {
    id: 'bot-island',
    name: '岛屿买手',
    shortName: '岛屿',
    avatarSeed: '岛屿买手',
    isMe: false,
    isFriend: false,
  },
  {
    id: 'bot-laopao',
    name: '拆签老炮',
    shortName: '老炮',
    avatarSeed: '拆签老炮',
    isMe: false,
    isFriend: false,
  },
];

export const ALL_PARTY_BOTS = [...DEFAULT_PARTY_BOTS, ...EXTRA_PARTY_BOTS];

export interface WaitingPartyRoom {
  id: string;
  code: string;
  maxSeats: number;
  hostBotId: string;
  botIds: string[];
  mode: PartyMode;
  specialty: PartySpecialty;
  modeLabel: string;
  durationSec: PartyDurationSec;
  durationLabel: string;
  watermark: string;
  title: string;
  subtitle: string;
  palette: 'peach' | 'apricot';
}

export const WAITING_PARTY_ROOMS: WaitingPartyRoom[] = [
  {
    id: 'waiting-8429',
    code: '8429',
    maxSeats: 4,
    hostBotId: 'bot-xiaoman',
    botIds: ['bot-xiaoman', 'bot-cola', 'bot-azhe'],
    mode: 'mixed',
    specialty: 0,
    modeLabel: '全能混合',
    durationSec: 180,
    durationLabel: '3分钟',
    watermark: 'Lobby',
    title: '全能混合 · 差 1 人开局',
    subtitle: '3/4 人在房 · 5 种题型同步积分战',
    palette: 'peach',
  },
  {
    id: 'waiting-5190',
    code: '5190',
    maxSeats: 4,
    hostBotId: 'bot-island',
    botIds: ['bot-island', 'bot-laopao'],
    mode: 'single',
    specialty: 1,
    modeLabel: '估价专场',
    durationSec: 90,
    durationLabel: '90秒',
    watermark: 'Room',
    title: '估价专场 · 90 秒快局',
    subtitle: '2/4 人在房 · 专拆二手溢价短局',
    palette: 'apricot',
  },
];

export interface PartyRoundQuestion {
  roundNo: number;
  qType: PartySpecialty;
  limitSec: number;
  title: string;
  q1Items?: Q1Item[];
  q2RetailPrice?: number;
  q2TruePrice?: number;
  q2ItemName?: string;
  placeholder?: string;
}

// Primary 5 questions reuse exact Daily Audit pool; additional variants support multi-round Single Specialty mode!
const EXTRA_Q2_VARIANTS = [
  {
    title: '官方 ¥1,899 大牌头戴降噪耳机（95 新），二手平台真实均价是多少？',
    retail: 1899,
    truth: 1080,
    item: '头戴降噪耳机',
  },
  {
    title: '官方 ¥3,199 戴森高速吹风机（用半年 9 成新），二手平台真实均价是多少？',
    retail: 3199,
    truth: 1580,
    item: '戴森吹风机',
  },
  {
    title: '官方 ¥2,299 巴慕达蒸汽烤面包机（闲置 95 新），二手平台真实均价是多少？',
    retail: 2299,
    truth: 1120,
    item: '巴慕达烤箱',
  },
];

export function buildPartyQuestion(roundNo: number, mode: PartyMode, specialty: PartySpecialty): PartyRoundQuestion {
  const qType: PartySpecialty = mode === 'mixed' ? ((roundNo % 5) as PartySpecialty) : specialty;
  const specMeta = PARTY_SPECIALTIES[qType];

  if (qType === 0) {
    return {
      roundNo,
      qType: 0,
      limitSec: specMeta.limitSec,
      title: '按「官方标准零售价」从高到低拖拽排序',
      q1Items: Q1_INITIAL_SHUFFLED,
    };
  }
  if (qType === 1) {
    const v = EXTRA_Q2_VARIANTS[Math.floor(roundNo / (mode === 'mixed' ? 5 : 1)) % EXTRA_Q2_VARIANTS.length];
    return {
      roundNo,
      qType: 1,
      limitSec: specMeta.limitSec,
      title: v.title,
      q2RetailPrice: v.retail,
      q2TruePrice: v.truth,
      q2ItemName: v.item,
    };
  }
  if (qType === 2) {
    return {
      roundNo,
      qType: 2,
      limitSec: specMeta.limitSec,
      title: '说出 1 个 ¥500 以内、口碑公认好穿的通勤 / 慢跑鞋品牌',
      placeholder: '示例：必迈',
    };
  }
  if (qType === 3) {
    return {
      roundNo,
      qType: 3,
      limitSec: specMeta.limitSec,
      title: '基准：耐克 Nike（1964）· 说出创立更早的服饰/运动/鞋包品牌',
      placeholder: '示例：李维斯',
    };
  }
  return {
    roundNo,
    qType: 4,
    limitSec: specMeta.limitSec,
    title: '30 秒狂敲「鞋类品牌」（回车连续入账 · 上不封顶）',
    placeholder: '示例：萨洛蒙',
  };
}

export function scorePartyQuestion(
  q: PartyRoundQuestion,
  payload: {
    q1Order?: Q1Item[];
    q2Guess?: number;
    textAnswer?: string;
    q5Matches?: { canonical: string; points: 10 | 20 }[];
  }
): AuditQuestionResult {
  if (q.qType === 0) {
    return scoreQ1((payload.q1Order || Q1_INITIAL_SHUFFLED).map((i) => i.id));
  }
  if (q.qType === 1) {
    const guess = payload.q2Guess ?? 1080;
    const truth = q.q2TruePrice ?? 1080;
    if (truth === 1080) return scoreQ2(guess);
    // Generic error-rate scorer for extra Q2 specialty variants
    const err = Math.abs(guess - truth) / truth;
    let points = 0;
    let badge = '冤种警报';
    let quip = `真实二手均价约 ¥${truth.toLocaleString()}，你估了 ¥${guess.toLocaleString()}`;
    let tierColor: AuditQuestionResult['tierColor'] = 'gray';
    if (err <= 0.05) {
      points = 100;
      badge = '精准拆签';
      tierColor = 'green';
    } else if (err <= 0.15) {
      points = 75;
      badge = '懂行估价';
      tierColor = 'green';
    } else if (err <= 0.25) {
      points = 45;
      badge = '略有偏差';
      tierColor = 'blue';
    } else if (err <= 0.4) {
      points = 20;
      badge = '容易买贵';
      tierColor = 'amber';
    }
    return {
      qIndex: 1,
      typeLabel: '精准估价',
      icon: '🏷️',
      points,
      badge,
      quip,
      userAnswerSummary: `估价 ¥${guess.toLocaleString()}`,
      standardAnswerSummary: `¥${truth.toLocaleString()}`,
      tierColor,
      shake: points === 0,
    };
  }
  if (q.qType === 2) {
    return scoreQ3(payload.textAnswer || '');
  }
  if (q.qType === 3) {
    return scoreQ4(payload.textAnswer || '');
  }
  const list = payload.q5Matches || [];
  const pts = list.reduce((a, b) => a + b.points, 0);
  return {
    qIndex: 4,
    typeLabel: '限时狂飙',
    icon: '🔥',
    points: pts,
    badge: pts >= 100 ? '手速狂魔' : pts >= 50 ? '稳健输出' : '热身收官',
    quip: `30 秒狂敲 ${list.length} 个鞋牌，入账 +${pts} PTS！`,
    userAnswerSummary: list.length > 0 ? list.map((m) => m.canonical).join('、') : '未命中',
    standardAnswerSummary: '大众牌 +10 / 小众牌 +20（上不封顶）',
    tierColor: pts >= 80 ? 'green' : pts >= 40 ? 'blue' : pts > 0 ? 'amber' : 'gray',
    shake: pts === 0,
  };
}

export function simulateBotRoundAnswer(
  botId: string,
  qType: PartySpecialty,
  roundNo: number
): { answer: string; points: number; broadcast?: string } {
  const alt = roundNo >= 5;
  if (botId === 'bot-xiaoman') {
    if (qType === 0) return { answer: '命中 2 格', points: alt ? 75 : 50 };
    if (qType === 1) return { answer: '估 ¥1,180', points: 75 };
    if (qType === 2) return { answer: '索康尼', points: 85, broadcast: '@林小满 挖出深海宝藏「索康尼」+85！' };
    if (qType === 3) return { answer: '斐乐 (1911)', points: 65 };
    return { answer: '昂跑、必迈、耐克', points: 50 };
  }
  if (botId === 'bot-cola') {
    if (qType === 0) return { answer: '命中 1 格', points: 25 };
    if (qType === 1) {
      return {
        answer: '估 ¥1,620',
        points: 20,
        broadcast: '@可乐加冰 估价偏高，全场可点「💸冤种」调侃！',
      };
    }
    if (qType === 2) return { answer: '耐克', points: 10 };
    if (qType === 3) return { answer: 'Vans (1966)', points: 0, broadcast: '@可乐加冰 的 Vans 比耐克还年轻，挑战失败！' };
    return { answer: '安踏、李宁', points: 20 };
  }
  // bot-azhe
  if (qType === 0) return { answer: '命中 3 格', points: 75 };
  if (qType === 1) return { answer: '估 ¥1,050', points: 100, broadcast: '@冷面阿哲 误差 3% 精准拆签 +100！' };
  if (qType === 2) return { answer: '多威', points: 85 };
  if (qType === 3) return { answer: '李维斯 (1853)', points: 100 };
  return { answer: '萨洛蒙、HOKA、美津浓', points: 60 };
}

export function getPartyHighlightTag(player: PartyPlayer, rankIdx: number): string {
  if (player.q2Points >= 100 && rankIdx === 0) return '本局估价之神';
  if (player.q4Points >= 85) return '老字号活字典';
  if (player.q5Points >= 80) return '手速狂魔';
  if (rankIdx === 0) return '鉴宝稳健派';
  if (player.score >= 200) return '深海挑货官';
  return '快乐陪跑员';
}

export const PARTY_REACTIONS = [
  { id: 'king', emoji: '🔥', label: '懂王', bg: 'bg-[#EEF0FF] border-[#C7D2FE] text-[#3730A3]' },
  { id: 'sucker', emoji: '💸', label: '冤种', bg: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]' },
  { id: 'twin', emoji: '🤝', label: '撞脑了', bg: 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]' },
  { id: 'wild', emoji: '😱', label: '离谱', bg: 'bg-[#F3E8FF] border-[#DDD6FE] text-[#6D28D9]' },
] as const;

export { matchQ5ShoeBrand };
