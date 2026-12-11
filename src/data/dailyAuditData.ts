export interface AuditQuestionResult {
  qIndex: number; // 0..4
  typeLabel: string;
  icon: string;
  points: number; // 0..100
  badge: string;
  quip: string;
  userAnswerSummary: string;
  standardAnswerSummary: string;
  tierColor: 'green' | 'blue' | 'amber' | 'rose' | 'gray';
  shake?: boolean;
  canNominate?: boolean;
  nominated?: boolean;
}

export interface AuditSessionResult {
  issueNo: number;
  totalPoints: number;
  beatPct: number;
  rankTitle: string;
  results: AuditQuestionResult[];
  completedAt: string;
}

export interface Q1Item {
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  price: number;
  shortDesc: string;
}

export const Q1_STANDARD_ORDER: Q1Item[] = [
  { id: 'B', name: '戴森高速吹风机', price: 3199, shortDesc: '高溢价吹风标杆' },
  { id: 'A', name: '巴慕达蒸汽烤面包机', price: 2299, shortDesc: '网红日式吐司机' },
  { id: 'C', name: '摩飞多功能料理锅', price: 899, shortDesc: '居家热门网红锅' },
  { id: 'D', name: '徕芬高速吹风机', price: 599, shortDesc: '国产高速平替王' },
];

export const Q1_INITIAL_SHUFFLED: Q1Item[] = [
  Q1_STANDARD_ORDER[1], // A 巴慕达
  Q1_STANDARD_ORDER[3], // D 徕芬
  Q1_STANDARD_ORDER[0], // B 戴森
  Q1_STANDARD_ORDER[2], // C 摩飞
];

export function scoreQ1(orderedIds: string[]): AuditQuestionResult {
  const stdIds = Q1_STANDARD_ORDER.map((i) => i.id);
  let correct = 0;
  for (let i = 0; i < 4; i++) {
    if (orderedIds[i] === stdIds[i]) correct++;
  }
  const points = correct * 25;
  let badge = '价格盲盒';
  let quip = '价格盲盒玩家，买小家电千万先来拆签';
  let tierColor: AuditQuestionResult['tierColor'] = 'gray';

  if (points === 100) {
    badge = '完美排价';
    quip = '完美排价！溢价标签在你眼里全是透明的';
    tierColor = 'green';
  } else if (points >= 50) {
    badge = '差一步';
    quip = '差一步，巴慕达再贵还是略逊戴森一筹';
    tierColor = 'blue';
  } else if (points === 25) {
    badge = '略低估';
    quip = '低估了网红烤面包机的品牌溢价';
    tierColor = 'amber';
  }

  return {
    qIndex: 0,
    typeLabel: '价格排序',
    icon: '🏷️',
    points,
    badge,
    quip,
    userAnswerSummary: orderedIds.join(' > '),
    standardAnswerSummary: '戴森(¥3,199) > 巴慕达(¥2,299) > 摩飞(¥899) > 徕芬(¥599)',
    tierColor,
    shake: points === 0,
  };
}

export const Q2_STANDARD_PRICE = 1080;

export function scoreQ2(guess: number): AuditQuestionResult {
  const errRate = Math.abs(guess - Q2_STANDARD_PRICE) / Q2_STANDARD_PRICE;
  let points = 0;
  let badge = '冤种警报';
  let quip = '冤种警报 · 不是砍到大动脉，就是精准接盘';
  let tierColor: AuditQuestionResult['tierColor'] = 'gray';

  if (errRate <= 0.05) {
    points = 100;
    badge = '精准拆签';
    quip = '精准拆签 · 误差极小，二手贩子见你绕道走';
    tierColor = 'green';
  } else if (errRate <= 0.15) {
    points = 75;
    badge = '懂行估价';
    quip = '懂行估价 · 眼光在线，没被官方标价唬住';
    tierColor = 'green';
  } else if (errRate <= 0.25) {
    points = 45;
    badge = '略有偏差';
    quip = '略有偏差 · 数码产品落地打六折是常态';
    tierColor = 'blue';
  } else if (errRate <= 0.4) {
    points = 20;
    badge = '容易买贵';
    quip = '容易买贵 · 对溢价的残酷程度还不够了解';
    tierColor = 'amber';
  }

  return {
    qIndex: 1,
    typeLabel: '拆溢价',
    icon: '💰',
    points,
    badge,
    quip,
    userAnswerSummary: `估价 ¥${guess.toLocaleString()}`,
    standardAnswerSummary: '真实二手均价 ¥1,080（±5% 满分）',
    tierColor,
    shake: points === 0,
  };
}

interface Q3Tier {
  points: number;
  badge: string;
  quip: string;
  tierColor: AuditQuestionResult['tierColor'];
  shake?: boolean;
  aliases: string[];
}

export const Q3_TIERS: Q3Tier[] = [
  {
    points: 100,
    badge: '千里挑一',
    quip: '芬兰百年跑鞋，曾把三条杠商标卖给阿迪达斯',
    tierColor: 'green',
    aliases: ['karhu', '卡胡', 'altra'],
  },
  {
    points: 85,
    badge: '深海宝藏',
    quip: '硬核行家认证！真跑步的人才知道的宝藏',
    tierColor: 'green',
    aliases: ['多威', 'do-win', 'dowin', '索康尼', 'saucony', '布鲁克斯', 'brooks'],
  },
  {
    points: 60,
    badge: '稀有洞察',
    quip: '撕掉品牌税，把钱全花在中底脚感上',
    tierColor: 'blue',
    aliases: ['必迈', 'bmai', '迪卡侬', 'kiprun', '中乔', '乔丹'],
  },
  {
    points: 30,
    badge: '鱼群常规',
    quip: '稳妥实用派，大众口碑安全牌',
    tierColor: 'blue',
    aliases: ['特步', '361', '361°', '361度', '鸿星尔克', '美津浓', 'mizuno'],
  },
  {
    points: 15,
    badge: 'Too Clever 撞梗',
    quip: '今天已有 2,418 个显眼包交了同款答案',
    tierColor: 'rose',
    shake: true,
    aliases: ['足力健', '回力', '拼多多', '白牌'],
  },
  {
    points: 10,
    badge: '浮游共识',
    quip: '第一反应没毛病，但还可以挖得更深',
    tierColor: 'amber',
    aliases: ['耐克', 'nike', '阿迪', '阿迪达斯', 'adidas', '安踏', '李宁', '斯凯奇', 'skechers'],
  },
];

function normalizeInput(s: string): string {
  return s.trim().toLowerCase().replace(/[\s·\-_.。，,]/g, '');
}

export function scoreQ3(rawInput: string): AuditQuestionResult {
  const norm = normalizeInput(rawInput);
  if (!norm) {
    return {
      qIndex: 2,
      typeLabel: '稀有枚举',
      icon: '👟',
      points: 0,
      badge: '超时交白卷',
      quip: '犹豫太久错过验货窗口，结算后可查看宝藏词库',
      userAnswerSummary: '未作答',
      standardAnswerSummary: '千里挑一：Karhu/Altra｜深海宝藏：多威/索康尼/布鲁克斯',
      tierColor: 'gray',
      shake: true,
    };
  }

  for (const tier of Q3_TIERS) {
    if (tier.aliases.some((a) => normalizeInput(a) === norm || norm.includes(normalizeInput(a)))) {
      return {
        qIndex: 2,
        typeLabel: '稀有枚举',
        icon: '👟',
        points: tier.points,
        badge: tier.badge,
        quip: tier.quip,
        userAnswerSummary: rawInput.trim(),
        standardAnswerSummary: '千里挑一：Karhu/Altra｜深海宝藏：多威/索康尼/布鲁克斯',
        tierColor: tier.tierColor,
        shake: tier.shake,
      };
    }
  }

  return {
    qIndex: 2,
    typeLabel: '稀有枚举',
    icon: '👟',
    points: 0,
    badge: '未收录冷门',
    quip: '词库暂未收录该品牌，结算后可一键提名入库！',
    userAnswerSummary: rawInput.trim(),
    standardAnswerSummary: '千里挑一：Karhu/Altra｜深海宝藏：多威/索康尼/布鲁克斯',
    tierColor: 'gray',
    shake: true,
    canNominate: true,
  };
}

export interface BrandYearEntry {
  display: string;
  year: number;
  aliases: string[];
}

export const Q4_BRAND_YEARS: BrandYearEntry[] = [
  { display: '爱马仕 Hermès', year: 1837, aliases: ['爱马仕', 'hermes', 'hermès'] },
  { display: "李维斯 Levi's", year: 1853, aliases: ['李维斯', 'levis', "levi's"] },
  { display: '路易威登 LV', year: 1854, aliases: ['路易威登', 'lv', 'louisvuitton'] },
  { display: '博柏利 Burberry', year: 1856, aliases: ['博柏利', '巴宝莉', 'burberry'] },
  { display: '斯伯丁 Spalding', year: 1876, aliases: ['斯伯丁', 'spalding'] },
  { display: 'Carhartt', year: 1889, aliases: ['carhartt', '卡哈特'] },
  { display: '锐步 Reebok', year: 1895, aliases: ['锐步', 'reebok'] },
  { display: '索康尼 Saucony', year: 1898, aliases: ['索康尼', 'saucony'] },
  { display: 'New Balance', year: 1906, aliases: ['newbalance', 'nb', '新百伦'] },
  { display: '美津浓 Mizuno', year: 1906, aliases: ['美津浓', 'mizuno'] },
  { display: '匡威 Converse', year: 1908, aliases: ['匡威', 'converse'] },
  { display: '斐乐 FILA', year: 1911, aliases: ['斐乐', 'fila'] },
  { display: '古驰 Gucci', year: 1921, aliases: ['古驰', 'gucci'] },
  { display: '鳄鱼 Lacoste', year: 1933, aliases: ['鳄鱼', 'lacoste'] },
  { display: '哥伦比亚 Columbia', year: 1938, aliases: ['哥伦比亚', 'columbia'] },
  { display: '萨洛蒙 Salomon', year: 1947, aliases: ['萨洛蒙', 'salomon'] },
  { display: '彪马 Puma', year: 1948, aliases: ['彪马', 'puma'] },
  { display: '阿迪达斯 Adidas', year: 1949, aliases: ['阿迪达斯', '阿迪', 'adidas'] },
  { display: '亚瑟士 Asics', year: 1949, aliases: ['亚瑟士', 'asics'] },
  { display: '盟可睐 Moncler', year: 1952, aliases: ['盟可睐', '蒙口', 'moncler'] },
  { display: '暇步士 Hush Puppies', year: 1958, aliases: ['暇步士', 'hushpuppies'] },
  { display: '北极狐 Fjällräven', year: 1960, aliases: ['北极狐', 'fjallraven'] },
  { display: 'Sorel', year: 1962, aliases: ['sorel', '冰熊'] },
  // 1964 & newer (0 pts)
  { display: '耐克 Nike', year: 1964, aliases: ['耐克', 'nike'] },
  { display: 'Vans 万斯', year: 1966, aliases: ['vans', '万斯'] },
  { display: '北面 The North Face', year: 1966, aliases: ['北面', 'tnf', 'thenorthface'] },
  { display: '优衣库 Uniqlo', year: 1984, aliases: ['优衣库', 'uniqlo'] },
  { display: '始祖鸟 Arc’teryx', year: 1989, aliases: ['始祖鸟', 'arcteryx'] },
  { display: '李宁', year: 1990, aliases: ['李宁', 'lining'] },
  { display: '安踏', year: 1991, aliases: ['安踏', 'anta'] },
  { display: 'Lululemon', year: 1998, aliases: ['lululemon', '露露乐蒙'] },
  { display: 'HOKA', year: 2009, aliases: ['hoka'] },
  { display: '昂跑 On', year: 2010, aliases: ['昂跑', 'on'] },
];

export function scoreQ4(rawInput: string): AuditQuestionResult {
  const norm = normalizeInput(rawInput);
  if (!norm) {
    return {
      qIndex: 3,
      typeLabel: '接力鉴宝',
      icon: '⏳',
      points: 0,
      badge: '超时交白卷',
      quip: '未能在 25 秒内反杀 @可乐加冰（耐克 1964）',
      userAnswerSummary: '未作答',
      standardAnswerSummary: '早于 1964 年：爱马仕(1837)、李维斯(1853)、NB(1906)、阿迪(1949)',
      tierColor: 'gray',
      shake: true,
    };
  }

  const found = Q4_BRAND_YEARS.find((b) =>
    b.aliases.some((a) => normalizeInput(a) === norm || norm.includes(normalizeInput(a)))
  );

  if (!found) {
    return {
      qIndex: 3,
      typeLabel: '接力鉴宝',
      icon: '⏳',
      points: 0,
      badge: '未收录品牌',
      quip: '品牌年份库暂未收录，结算后可一键提名入库！',
      userAnswerSummary: rawInput.trim(),
      standardAnswerSummary: '早于 1964 年：爱马仕(1837)、李维斯(1853)、NB(1906)、阿迪(1949)',
      tierColor: 'gray',
      shake: true,
      canNominate: true,
    };
  }

  const diff = 1964 - found.year;
  if (diff <= 0) {
    return {
      qIndex: 3,
      typeLabel: '接力鉴宝',
      icon: '⏳',
      points: 0,
      badge: '被反杀',
      quip: `${found.display} 创立于 ${found.year} 年，比 @可乐加冰 ${diff === 0 ? '同年' : '还年轻'}`,
      userAnswerSummary: `${found.display} (${found.year})`,
      standardAnswerSummary: '早于 1964 年：爱马仕(1837)、李维斯(1853)、NB(1906)、阿迪(1949)',
      tierColor: 'rose',
      shake: true,
    };
  }

  let points = 25;
  let badge = '险胜接力';
  let tierColor: AuditQuestionResult['tierColor'] = 'amber';
  if (found.year <= 1864) {
    points = 100;
    badge = '百年老字号';
    tierColor = 'green';
  } else if (found.year <= 1904) {
    points = 85;
    badge = '古董级鉴宝';
    tierColor = 'green';
  } else if (found.year <= 1934) {
    points = 65;
    badge = '资深行家';
    tierColor = 'blue';
  } else if (found.year <= 1954) {
    points = 45;
    badge = '稳健反杀';
    tierColor = 'blue';
  }

  return {
    qIndex: 3,
    typeLabel: '接力鉴宝',
    icon: '⏳',
    points,
    badge,
    quip: `${found.display} 创立于 ${found.year} 年，比 @可乐加冰 早了 ${diff} 年！`,
    userAnswerSummary: `${found.display} (${found.year})`,
    standardAnswerSummary: '早于 1964 年：爱马仕(1837)、李维斯(1853)、NB(1906)、阿迪(1949)',
    tierColor,
  };
}

export interface Q5BrandEntry {
  canonical: string;
  points: 10 | 20;
  aliases: string[];
}

export const Q5_SHOE_BRANDS: Q5BrandEntry[] = [
  // +10 Mainstream
  { canonical: '耐克 Nike', points: 10, aliases: ['耐克', 'nike'] },
  { canonical: '阿迪达斯', points: 10, aliases: ['阿迪达斯', '阿迪', 'adidas'] },
  { canonical: '安踏', points: 10, aliases: ['安踏', 'anta'] },
  { canonical: '李宁', points: 10, aliases: ['李宁', 'lining'] },
  { canonical: '特步', points: 10, aliases: ['特步'] },
  { canonical: '361°', points: 10, aliases: ['361', '361°', '361度'] },
  { canonical: '鸿星尔克', points: 10, aliases: ['鸿星尔克'] },
  { canonical: '回力', points: 10, aliases: ['回力'] },
  { canonical: '匹克', points: 10, aliases: ['匹克', 'peak'] },
  { canonical: '匡威 Converse', points: 10, aliases: ['匡威', 'converse'] },
  { canonical: '万斯 Vans', points: 10, aliases: ['万斯', 'vans'] },
  { canonical: 'New Balance', points: 10, aliases: ['新百伦', 'nb', 'newbalance'] },
  { canonical: '斯凯奇', points: 10, aliases: ['斯凯奇', 'skechers'] },
  { canonical: '彪马 Puma', points: 10, aliases: ['彪马', 'puma'] },
  { canonical: '亚瑟士 Asics', points: 10, aliases: ['亚瑟士', 'asics'] },
  { canonical: '百丽 Belle', points: 10, aliases: ['百丽', 'belle'] },
  { canonical: '达芙妮', points: 10, aliases: ['达芙妮'] },
  { canonical: '乔丹 AJ', points: 10, aliases: ['乔丹', 'aj', 'jordan'] },
  { canonical: '飞跃', points: 10, aliases: ['飞跃'] },
  { canonical: '人本', points: 10, aliases: ['人本'] },
  { canonical: '热风', points: 10, aliases: ['热风'] },
  // +20 Niche / Vertical
  { canonical: '索康尼', points: 20, aliases: ['索康尼', 'saucony'] },
  { canonical: '萨洛蒙', points: 20, aliases: ['萨洛蒙', 'salomon'] },
  { canonical: 'HOKA', points: 20, aliases: ['hoka'] },
  { canonical: '昂跑 On', points: 20, aliases: ['昂跑', 'on'] },
  { canonical: '布鲁克斯', points: 20, aliases: ['布鲁克斯', 'brooks'] },
  { canonical: '美津浓', points: 20, aliases: ['美津浓', 'mizuno'] },
  { canonical: '鬼冢虎', points: 20, aliases: ['鬼冢虎', 'onitsukatiger'] },
  { canonical: '必迈 BMAI', points: 20, aliases: ['必迈', 'bmai'] },
  { canonical: '多威', points: 20, aliases: ['多威', 'dowin'] },
  { canonical: '添柏岚', points: 20, aliases: ['添柏岚', 'timberland', '大黄靴'] },
  { canonical: '马丁靴', points: 20, aliases: ['马丁靴', 'drmartens'] },
  { canonical: '勃肯', points: 20, aliases: ['勃肯', 'birkenstock'] },
  { canonical: 'Crocs', points: 20, aliases: ['crocs', '洞洞鞋'] },
  { canonical: 'UGG', points: 20, aliases: ['ugg'] },
  { canonical: '红翼 Red Wing', points: 20, aliases: ['红翼', 'redwing'] },
  { canonical: '锐步 Reebok', points: 20, aliases: ['锐步', 'reebok'] },
  { canonical: '斐乐 FILA', points: 20, aliases: ['斐乐', 'fila'] },
  { canonical: '迪卡侬', points: 20, aliases: ['迪卡侬', 'decathlon'] },
  { canonical: '卡胡 Karhu', points: 20, aliases: ['卡胡', 'karhu'] },
  { canonical: 'Altra', points: 20, aliases: ['altra'] },
  { canonical: '哥伦比亚', points: 20, aliases: ['哥伦比亚', 'columbia'] },
  { canonical: '北面', points: 20, aliases: ['北面', 'thenorthface'] },
  { canonical: '始祖鸟', points: 20, aliases: ['始祖鸟', 'arcteryx'] },
];

export function matchQ5ShoeBrand(rawInput: string): Q5BrandEntry | null {
  const norm = normalizeInput(rawInput);
  if (!norm) return null;
  return (
    Q5_SHOE_BRANDS.find((b) =>
      b.aliases.some((a) => normalizeInput(a) === norm || norm === normalizeInput(b.canonical))
    ) || null
  );
}

export function getAuditRank(totalPoints: number): { rankTitle: string; beatPct: number } {
  if (totalPoints >= 421) return { rankTitle: '价格屠夫', beatPct: Math.min(99, 92 + Math.round((totalPoints - 421) / 12)) };
  if (totalPoints >= 301) return { rankTitle: '深海挑货官', beatPct: 72 + Math.round(((totalPoints - 301) / 120) * 19) };
  if (totalPoints >= 151) return { rankTitle: '人间清醒路人', beatPct: 35 + Math.round(((totalPoints - 151) / 150) * 35) };
  return { rankTitle: '浅滩大冤种', beatPct: Math.max(6, Math.round((totalPoints / 150) * 34)) };
}

export function buildZeroSpoilerReceiptEmoji(session: AuditSessionResult): string {
  const blocks = session.results
    .map((r) => {
      if (r.points >= 85) return '🟩';
      if (r.points >= 45) return '🟦';
      if (r.points >= 15) return '🟨';
      return '⬜';
    })
    .join('');
  return `拆签 #${session.issueNo} 🏷️ ${session.totalPoints} PTS｜${blocks}🔥｜${session.rankTitle}\n来「验货」比比谁更清醒 👉 https://genki-life.github.io/tagless/`;
}

export interface AuditMatchPeer {
  id: string;
  name: string;
  char: string;
  bg: string;
  score: number;
  rankTitle: string;
  anchorTag: string;
  anchorDetail: string;
  icebreakers: string[];
}

export function getAuditPeers(session: AuditSessionResult): AuditMatchPeer[] {
  const q4Res = session.results[3];
  const q2Res = session.results[1];
  const base = Math.max(180, session.totalPoints);
  return [
    // Batch 0 (Initial 3)
    {
      id: 'peer-cola',
      name: '可乐加冰',
      char: '冰',
      bg: '#98B5FF',
      score: Math.max(210, base - 15),
      rankTitle: session.rankTitle,
      anchorTag: q4Res && q4Res.points > 0 ? 'Q4 擂台被你反杀' : 'Q4 擂台守擂成功',
      anchorDetail:
        q4Res && q4Res.points > 0
          ? `TA 出了「耐克 1964」，被你的「${q4Res.userAnswerSummary}」强势反杀`
          : `TA 守住了「耐克 1964」擂台，等你下次再战`,
      icebreakers: [
        q4Res && q4Res.points > 0
          ? `哈哈 Q4 用 ${q4Res.userAnswerSummary} 把你 1964 耐克反杀了！`
          : 'Q4 居然没打过你的耐克 1964，服了！',
        '你平时买运动鞋一般看重哪些小众牌子？',
      ],
    },
    {
      id: 'peer-xiaoman',
      name: '林小满',
      char: '满',
      bg: '#F7C6D4',
      score: base + 10,
      rankTitle: session.rankTitle,
      anchorTag: 'Q2 估价仅差 ¥20',
      anchorDetail: `你在 Q2 ${q2Res?.userAnswerSummary || '估价精准'}，和 TA 二手行情直觉高度重合`,
      icebreakers: ['今天 Q2 二手耳机咱俩估价几乎一模一样！', '最近有没有什么差点交智商税但忍住的单品？'],
    },
    {
      id: 'peer-azhe',
      name: '冷面阿哲',
      char: '哲',
      bg: '#111318',
      score: base + 25,
      rankTitle: '价格屠夫',
      anchorTag: 'Q3 同频硬核鞋控',
      anchorDetail: '同样拒绝品牌溢价，偏好硬核实战跑鞋与高保值二手数码',
      icebreakers: ['刚打完今日验货，求推荐 500 内脚感最稳的慢跑鞋！', '你 Q5 30 秒敲了几个鞋牌？'],
    },

    // Batch 1 (Refresh 1)
    {
      id: 'peer-luye',
      name: '陆野',
      char: '野',
      bg: '#BFE8D4',
      score: Math.max(200, base - 5),
      rankTitle: session.rankTitle,
      anchorTag: 'Q1 价格排序全中同好',
      anchorDetail: '对小家电品牌溢价极其敏感，擅长 3 秒拆穿网红智商税',
      icebreakers: ['今天 Q1 小家电排价咱俩思路一模一样！', '最近有没有买过最不后悔的小家电？'],
    },
    {
      id: 'peer-ayu',
      name: '阿屿',
      char: '屿',
      bg: '#FDE0A6',
      score: base + 5,
      rankTitle: session.rankTitle,
      anchorTag: 'Q5 30 秒鞋牌狂飙对手',
      anchorDetail: '同样 30 秒连敲小众跑鞋冲分，鞋柜库存深不见底',
      icebreakers: ['Q5 你 30 秒敲出了哪些小众鞋牌？', '平时买跑鞋会看中底科技还是直接看折扣？'],
    },
    {
      id: 'peer-xiaoxi',
      name: '小溪',
      char: '溪',
      bg: '#E7D4FF',
      score: Math.max(190, base - 20),
      rankTitle: session.rankTitle,
      anchorTag: 'Q3 撞答案「必迈」',
      anchorDetail: '和你一样在 500 元内通勤跑鞋里一眼选中高性价比国货',
      icebreakers: ['居然在 Q3 撞答案了！你穿过必迈哪一款？', '还有什么冷门但好穿的通勤鞋推荐吗？'],
    },

    // Batch 2 (Refresh 2)
    {
      id: 'peer-chenmo',
      name: '陈默',
      char: '默',
      bg: '#C7D6FE',
      score: base + 15,
      rankTitle: session.rankTitle,
      anchorTag: 'Q4 同样搬出百年老字号',
      anchorDetail: '一眼认出百年品牌创立年份，对服饰历史如数家珍',
      icebreakers: ['Q4 咱俩都搬出百年老牌了！你当时填的哪个？', '平时会收复古古着或者二手老款吗？'],
    },
    {
      id: 'peer-bailu',
      name: '白鹿',
      char: '鹿',
      bg: '#F7C6D4',
      score: Math.max(205, base - 10),
      rankTitle: session.rankTitle,
      anchorTag: 'Q2 耳机二手行情活字典',
      anchorDetail: '常年蹲咸鱼捡漏 95 新数码，一眼看穿落地打六折规律',
      icebreakers: ['今天 Q2 降噪耳机你估了多少？', '教教我怎么挑 95 新二手数码不翻车！'],
    },
    {
      id: 'peer-zhouzhou',
      name: '周周',
      char: '周',
      bg: '#BFE8D4',
      score: base + 20,
      rankTitle: '深海挑货官',
      anchorTag: 'Q1 秒排戴森与巴慕达',
      anchorDetail: '曾经踩过网红小家电的坑，如今是坚定的理性拔草派',
      icebreakers: ['Q1 巴慕达那个溢价我也一眼看穿了哈哈', '你买过最值的小家电是哪一件？'],
    },

    // Batch 3 (Refresh 3)
    {
      id: 'peer-shennan',
      name: '沈南',
      char: '南',
      bg: '#FDE0A6',
      score: base - 8,
      rankTitle: session.rankTitle,
      anchorTag: 'Q3 同写「索康尼」',
      anchorDetail: '硬核慢跑党，拒绝花冤枉钱买广告溢价',
      icebreakers: ['Q3 撞了索康尼！你平时跑量多少呀？', '500 内还有哪双鞋脚感能打？'],
    },
    {
      id: 'peer-mianmian',
      name: '眠眠',
      char: '眠',
      bg: '#E7D4FF',
      score: base + 12,
      rankTitle: session.rankTitle,
      anchorTag: 'Q5 小众鞋牌收割机',
      anchorDetail: '一口气敲出萨洛蒙、HOKA、昂跑，户外鞋控一枚',
      icebreakers: ['你也敲了萨洛蒙和 HOKA 吗？', '最近在纠结入手哪双通勤兼户外鞋！'],
    },
    {
      id: 'peer-awei',
      name: '阿维',
      char: '维',
      bg: '#C7D6FE',
      score: base - 12,
      rankTitle: session.rankTitle,
      anchorTag: 'Q4 险胜耐克 1964',
      anchorDetail: '精准卡位 1940s–1950s 运动老牌，稳健不翻车',
      icebreakers: ['Q4 你用哪个牌子赢的耐克 1964？', '咱们分数差不到 15 分，好巧！'],
    },

    // Batch 4 (Share-Unlocked Bonus Refresh!)
    {
      id: 'peer-jiuzhe',
      name: '九折',
      char: '折',
      bg: '#F7C6D4',
      score: base + 30,
      rankTitle: '价格屠夫',
      anchorTag: '全能拆溢价高手',
      anchorDetail: '5 题总分与你旗鼓相当，擅长把大牌溢价打回原形',
      icebreakers: ['分享解锁刷到同分段大佬！你今天拿了多少分？', '平时买数码和鞋服有什么比价秘籍吗？'],
    },
    {
      id: 'peer-qinghe',
      name: '清禾',
      char: '禾',
      bg: '#BFE8D4',
      score: base + 6,
      rankTitle: session.rankTitle,
      anchorTag: 'Q2 误差 3% 精准拆签',
      anchorDetail: '对二手市场折价率拿捏极准，极少买贵踩坑',
      icebreakers: ['分享解锁遇到你！Q2 二手耳机你也猜中 1080 附近吗？', '最近心愿单里有什么在纠结的？'],
    },
    {
      id: 'peer-xingye',
      name: '星野',
      char: '星',
      bg: '#FDE0A6',
      score: Math.max(210, base - 4),
      rankTitle: session.rankTitle,
      anchorTag: 'Q3 + Q5 双料鞋圈同好',
      anchorDetail: '对冷门宝藏跑鞋如数家珍，逛完验货局常去心愿单帮人拔草',
      icebreakers: ['太巧了，咱俩验货分几乎一样！', '平时也会在心愿单帮别人劝退拔草吗？'],
    },
  ];
}

export interface PastAuditQuestion {
  qIndex: number;
  icon: string;
  typeLabel: string;
  shortTitle: string;
  prompt: string;
  standardAnswer: string;
  scoringRule: string;
  globalStats: string;
  answerExamples: string[];
  myAnswer?: string;
  myPoints?: number;
  myBadge?: string;
}

export interface PastAuditIssue {
  id: string;
  issueNo: number;
  dateLabel: string;
  participantsText: string;
  participated: boolean;
  totalPoints?: number;
  rankTitle?: string;
  beatPct?: number;
  questions: PastAuditQuestion[];
}

export const PAST_AUDIT_ISSUES: PastAuditIssue[] = [
  {
    id: 'past-41',
    issueNo: 41,
    dateLabel: '12月10日',
    participantsText: '12,840 人已参与',
    participated: true,
    totalPoints: 345,
    rankTitle: '深海挑货官',
    beatPct: 81,
    questions: [
      {
        qIndex: 0,
        icon: '📊',
        typeLabel: '价格排序',
        shortTitle: '小家电价格排序',
        prompt: '将 4 款热门小家电按官方标准零售价从高到低排序。',
        standardAnswer: '戴森吹风机 (¥3,199) ＞ 巴慕达烤箱 (¥2,299) ＞ 摩飞料理锅 (¥899) ＞ 徕芬吹风机 (¥599)',
        scoringRule: '每排对 1 个位置 +25 PTS，全对 100 PTS',
        globalStats: '全网全对率 38% · 最易混淆：巴慕达 vs 戴森',
        answerExamples: ['戴森 ¥3,199', '巴慕达 ¥2,299', '摩飞 ¥899', '徕芬 ¥599'],
        myAnswer: '排对 3 / 4 个位置',
        myPoints: 75,
        myBadge: '眼光很稳',
      },
      {
        qIndex: 1,
        icon: '🏷️',
        typeLabel: '精准估价',
        shortTitle: '耳机二手均价估价',
        prompt: '官方 ¥1,899 大牌头戴降噪耳机（半年 95 新箱说全），二手平台真实平均成交价是多少？',
        standardAnswer: '¥1,080（误差 ≤5% 拿满分）',
        scoringRule: '误差 ≤5% +100 / 5–15% +75 / 15–25% +45 / 25–40% +20',
        globalStats: '全网平均估价 ¥1,210 · 仅 22% 落在满分误差圈内',
        answerExamples: ['¥1,050（+100）', '¥1,080（标准）', '¥1,140（+75）'],
        myAnswer: '估价 ¥1,140（误差 5.6%）',
        myPoints: 75,
        myBadge: '懂行估价',
      },
      {
        qIndex: 2,
        icon: '👟',
        typeLabel: '逆向稀有度',
        shortTitle: '500元内通勤鞋枚举',
        prompt: '说出一个 ¥500 以内、口碑公认好穿的通勤 / 慢跑鞋品牌。',
        standardAnswer: '6 档逆向稀有度词库（越冷门硬核分越高）',
        scoringRule: '千里挑一 +100 / 深海 +85 / 稀有 +60 / 鱼群 +30 / 撞梗 +15 / 共识 +10',
        globalStats: '最高频撞答案：耐克(31%) · 撞梗彩蛋：足力健(14%)',
        answerExamples: ['Karhu +100', '索康尼 +85', '必迈 +60', '美津浓 +30'],
        myAnswer: '必迈',
        myPoints: 60,
        myBadge: '稀有洞察',
      },
      {
        qIndex: 3,
        icon: '⏳',
        typeLabel: '接力比早',
        shortTitle: '品牌创立年份比早',
        prompt: '基准为「耐克 Nike（1964）」，说出创立年份更早的服饰 / 运动 / 鞋包品牌。',
        standardAnswer: '早于 1964 年按年份差计分（1864 及以前满分）',
        scoringRule: '早 100年+ +100 / 60–99年 +85 / 30–59年 +65 / 10–29年 +45',
        globalStats: '全网挑战成功率 64% · 最多人翻车误填 Vans (1966)',
        answerExamples: ['爱马仕 1837 (+100)', '李维斯 1853 (+100)', 'NB 1906 (+65)', '阿迪 1949 (+45)'],
        myAnswer: 'New Balance（1906 · 早 58 年）',
        myPoints: 65,
        myBadge: '老牌玩家',
      },
      {
        qIndex: 4,
        icon: '🔥',
        typeLabel: '30秒狂飙',
        shortTitle: '30秒鞋类品牌狂飙',
        prompt: '30 秒内连续敲出「鞋类品牌」，自动去重，上不封顶。',
        standardAnswer: '大众高频鞋牌 +10/个 · 垂类小众鞋牌 +20/个',
        scoringRule: '上不封顶 · 手速与词库深度决定上限',
        globalStats: '全网人均得分 58 PTS · 最高纪录 190 PTS',
        answerExamples: ['萨洛蒙 +20', 'HOKA +20', '昂跑 +20', '回力 +10'],
        myAnswer: '萨洛蒙、HOKA、回力、耐克、安踏',
        myPoints: 70,
        myBadge: '稳健输出',
      },
    ],
  },
  {
    id: 'past-40',
    issueNo: 40,
    dateLabel: '12月09日',
    participantsText: '15,102 人已参与',
    participated: false,
    questions: [
      {
        qIndex: 0,
        icon: '📊',
        typeLabel: '价格排序',
        shortTitle: '咖啡机与水壶价格排序',
        prompt: '将 4 款居家饮品小家电按官方标准零售价从高到低排序。',
        standardAnswer: '德龙全自动 (¥3,899) ＞ 飞利浦意式 (¥2,199) ＞ 柏翠半自动 (¥799) ＞ 小熊养生壶 (¥299)',
        scoringRule: '每排对 1 个位置 +25 PTS，全对 100 PTS',
        globalStats: '全网全对率 51% · 咖啡党准确率高达 78%',
        answerExamples: ['德龙 ¥3,899', '飞利浦 ¥2,199', '柏翠 ¥799', '小熊 ¥299'],
      },
      {
        qIndex: 1,
        icon: '🏷️',
        typeLabel: '精准估价',
        shortTitle: '微单相机二手均价估价',
        prompt: '官方发售价 ¥5,999 的复古微单套机（快门 3,000 次 95 新），二手平台真实均价是多少？',
        standardAnswer: '¥4,380（热门复古微单保值率高达 73%）',
        scoringRule: '误差 ≤5% +100 / 5–15% +75 / 15–25% +45 / 25–40% +20',
        globalStats: '全网平均估价 ¥3,720 · 多数人低估了复古微单保值率',
        answerExamples: ['¥4,380（标准）', '¥4,200–¥4,590（满分圈）'],
      },
      {
        qIndex: 2,
        icon: '🎒',
        typeLabel: '逆向稀有度',
        shortTitle: '300元内口碑双肩包枚举',
        prompt: '说出一个 ¥300 以内、耐用能装的通勤双肩包品牌。',
        standardAnswer: '6 档逆向稀有度词库（拒绝智商税溢价）',
        scoringRule: '千里挑一 +100 / 深海 +85 / 稀有 +60 / 鱼群 +30 / 撞梗 +15 / 共识 +10',
        globalStats: '最高频撞答案：小米(36%) · 宝藏高分：迪卡侬 MH100 / 宜丽客',
        answerExamples: ['宜丽客 +100', '格里高利折扣款 +85', '迪卡侬 +60', '小米 +10'],
      },
      {
        qIndex: 3,
        icon: '⏳',
        typeLabel: '接力比早',
        shortTitle: '户外品牌创立年份比早',
        prompt: '基准为「北面 The North Face（1966）」，说出创立更早的户外 / 工装品牌。',
        standardAnswer: '早于 1966 年按年份差计分',
        scoringRule: '早 80年+ +100 / 50–79年 +85 / 20–49年 +65 / 1–19年 +35',
        globalStats: '全网挑战成功率 57% · 高频高分答案：Carhartt (1889)',
        answerExamples: ['Carhartt 1889 (+100)', '哥伦比亚 1938 (+65)', '萨洛蒙 1947 (+45)', '北极狐 1960 (+35)'],
      },
      {
        qIndex: 4,
        icon: '🔥',
        typeLabel: '30秒狂飙',
        shortTitle: '30秒护肤品牌狂飙',
        prompt: '30 秒内连续敲出「护肤品品牌」，大众 +10 / 小众成分党 +20，上不封顶。',
        standardAnswer: '大众高频 +10/个 · 功效/小众成分牌 +20/个',
        scoringRule: '上不封顶 · 自动去重',
        globalStats: '全网人均得分 64 PTS · 最高纪录 210 PTS',
        answerExamples: ['修丽可 +20', '适乐肤 +20', '珀莱雅 +10', '理肤泉 +20'],
      },
    ],
  },
];
