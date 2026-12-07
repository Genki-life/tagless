import { DiveMode, RarityResult, RarityTierId } from '../types';

interface KeywordBucket {
  tier: RarityTierId;
  label: string;
  badge: string;
  points: number;
  depthBase: number;
  percentileNum: number;
  percentileText: string;
  rankTitle: string;
  keywords: string[];
  quip: string;
}

const ENUM_BUCKETS: KeywordBucket[] = [
  {
    tier: 'too_clever',
    label: '自作聪明 · 撞梗彩蛋',
    badge: 'Too Clever',
    points: 15,
    depthBase: 680,
    percentileNum: 22,
    percentileText: 'Top 78%',
    rankTitle: '浅海抖机灵',
    keywords: ['ipad', '爱奇艺', '平板', '电动螺丝刀', '筋膜枪', 'ps5', 'switch', '健身环'],
    quip: '全网 38% 的段子手今天都在抖这个机灵，已被潜流雷达精准拦截！',
  },
  {
    tier: 'plankton',
    label: '浮游共识',
    badge: 'Plankton',
    points: 10,
    depthBase: 420,
    percentileNum: 15,
    percentileText: 'Top 85%',
    rankTitle: '海面常规派',
    keywords: ['空气炸锅', '跑步机', '榨汁机', '破壁机', '烤箱', '豆浆机', '走步机', '吸尘器'],
    quip: '大众第一反应！几乎每个家庭的橱柜深处都躺着一台同款。',
  },
  {
    tier: 'schooler',
    label: '鱼群常规',
    badge: 'Schooler',
    points: 30,
    depthBase: 1480,
    percentileNum: 52,
    percentileText: 'Top 48%',
    rankTitle: '中层鱼群',
    keywords: ['三明治机', '早餐机', '面包机', '咖啡机', '煮蛋器', '酸奶机', '洗地机', '扫地机器人', '电饼铛', '料理机'],
    quip: '经典精致生活幻觉单品，买前以为天天做早餐，买后只用过三次。',
  },
  {
    tier: 'rare',
    label: '稀有洞察',
    badge: 'Rare',
    points: 60,
    depthBase: 2460,
    percentileNum: 82,
    percentileText: 'Top 18%',
    rankTitle: '珊瑚暗礁',
    keywords: ['面条机', '华夫饼机', '多士炉', '封口机', '烘干机', '除螨仪', '泡脚桶', '足浴盆', '卷发棒', '挂烫机', '养生壶'],
    quip: '很有生活痛感的精准提名，说明你真的被种草又拔过草！',
  },
  {
    tier: 'deep_cut',
    label: '深海宝藏',
    badge: 'Deep Cut',
    points: 85,
    depthBase: 3420,
    percentileNum: 97.2,
    percentileText: 'Top 2.8%',
    rankTitle: '午夜海沟',
    keywords: ['超声波洗眼镜机', '洗眼镜机', '超声波', '棉花糖机', '电热饭盒', '章鱼小丸子机', '冰激凌机', '炒酸奶机', '制冰机', '蛋卷机'],
    quip: '极少人第一秒能想到的真实吃灰神物，你是懂反消费主义的！',
  },
  {
    tier: 'krillion',
    label: '千里挑一',
    badge: 'One in a Krillion',
    points: 100,
    depthBase: 3920,
    percentileNum: 99.4,
    percentileText: 'Top 0.6%',
    rankTitle: '马里亚纳',
    keywords: ['叠衣机', '剥瓜子机', '恒温杯垫', '围炉煮茶', '电动牙刷消毒器', '切葱机', '烤肠机', '爆米花机'],
    quip: '全网命中率不足 1% 的传奇级消费洞察，建议直接封神！',
  },
];

export function scoreDailyDive(mode: DiveMode, rawInput: string, extra?: { stance?: 'buy' | 'skip'; guessPrice?: number }): RarityResult {
  const clean = rawInput.trim();
  const lower = clean.toLowerCase();

  if (mode === 'enum') {
    for (const bucket of ENUM_BUCKETS) {
      if (bucket.keywords.some((kw) => lower.includes(kw))) {
        return {
          tier: bucket.tier,
          label: bucket.label,
          badge: bucket.badge,
          points: bucket.points,
          depthMeters: bucket.depthBase,
          percentileNum: bucket.percentileNum,
          percentileText: bucket.percentileText,
          rankTitle: bucket.rankTitle,
          quip: bucket.quip,
          answerText: clean,
          mode,
          canNominate: false,
        };
      }
    }

    // Unlisted reasonable answer (>=2 chars) -> Deep Cut / Krillion with nomination option
    if (clean.length >= 2) {
      return {
        tier: 'krillion',
        label: '千里挑一 · 冷门发现',
        badge: 'One in a Krillion',
        points: 100,
        depthMeters: 3790,
        percentileNum: 99.1,
        percentileText: 'Top 0.9%',
        rankTitle: '马里亚纳',
        quip: '词库尚未收录的冷门真实踩坑物！可一键提名入库，审核通过再补 +50 清醒值。',
        answerText: clean,
        mode,
        canNominate: true,
      };
    }

    return {
      tier: 'plankton',
      label: '浮游共识',
      badge: 'Plankton',
      points: 10,
      depthMeters: 380,
      percentileNum: 12,
      percentileText: 'Top 88%',
      rankTitle: '浅海漂流',
      quip: '答案太短啦，下次多写两个字就能下潜更深！',
      answerText: clean || '未填写',
      mode,
    };
  }

  if (mode === 'blind') {
    const stance = extra?.stance || 'skip';
    const rareReason = ['闲鱼', '二手', '保值', '租', '现金流', '日均', '平替'].some((k) => clean.includes(k));
    if (rareReason) {
      return {
        tier: 'deep_cut',
        label: '深海宝藏 · 稀有视角',
        badge: 'Deep Cut',
        points: 85,
        depthMeters: 3480,
        percentileNum: 96.8,
        percentileText: 'Top 3.2%',
        rankTitle: '午夜海沟',
        quip: `全网 64% 投劝退，而你的「${stance === 'buy' ? '支持买' : '劝退'}」切中了二手保值/现金流核心算账逻辑！`,
        answerText: `${stance === 'buy' ? '支持买' : '劝退'} · ${clean}`,
        mode,
      };
    }
    return {
      tier: 'rare',
      label: '稀有洞察',
      badge: 'Rare',
      points: 60,
      depthMeters: 2540,
      percentileNum: 84,
      percentileText: 'Top 16%',
      rankTitle: '珊瑚暗礁',
      quip: `全网 64% 判官选择了劝退，你的判断稳健清晰，很有理性买手潜质。`,
      answerText: `${stance === 'buy' ? '支持买' : '劝退'} · ${clean || '理性权衡'}`,
      mode,
    };
  }

  // Price estimation mode (True market price: ¥260)
  const guess = extra?.guessPrice ?? 300;
  const truth = 260;
  const errPct = Math.abs(guess - truth) / truth;
  if (errPct <= 0.15) {
    return {
      tier: 'krillion',
      label: '千里挑一 · 神级估价师',
      badge: 'One in a Krillion',
      points: 100,
      depthMeters: 3890,
      percentileNum: 99.2,
      percentileText: 'Top 0.8%',
      rankTitle: '马里亚纳',
      quip: `真实闲鱼 95 新均价 ¥${truth}，你猜 ¥${guess}，误差仅 ${Math.round(errPct * 100)}%！闭眼逛闲鱼都不会被坑。`,
      answerText: `估价 ¥${guess}`,
      mode,
    };
  }
  if (errPct <= 0.35) {
    return {
      tier: 'deep_cut',
      label: '深海鉴价师',
      badge: 'Deep Cut',
      points: 85,
      depthMeters: 3260,
      percentileNum: 94.5,
      percentileText: 'Top 5.5%',
      rankTitle: '午夜海沟',
      quip: `真实均价 ¥${truth}（你猜 ¥${guess}），已经摸透了直播间溢价的真实水分！`,
      answerText: `估价 ¥${guess}`,
      mode,
    };
  }
  return {
    tier: 'schooler',
    label: '鱼群常规',
    badge: 'Schooler',
    points: 30,
    depthMeters: 1520,
    percentileNum: 49,
    percentileText: 'Top 51%',
    rankTitle: '中层鱼群',
    quip: `原价 ¥1,200 的洗脸仪闲鱼 95 新其实只值 ¥${truth}（你猜 ¥${guess}），这就是消费主义折旧率！`,
    answerText: `估价 ¥${guess}`,
    mode,
  };
}

export function polishStoryDeterministic(title: string, story: string, price: string): { title: string; story: string } {
  const cleanTitle = title.trim() || '想买一件纠结很久的单品';
  const cleanPrice = price.trim() || '1299';
  const polishedTitle =
    cleanTitle.length > 16 ? `${cleanTitle.slice(0, 14)}值得冲吗` : cleanTitle.includes('吗') ? cleanTitle : `${cleanTitle}值得买吗`;
  const polishedStory = story.trim()
    ? `${story.trim().slice(0, 58)}。预算 ¥${cleanPrice}，怕买回来吃灰又实在眼馋，求各位理智判官帮我拍个板！`
    : `预算 ¥${cleanPrice}，观望了整整两周还是拿不准：高频刚需还是三分钟热度？求有同款或平替经验的判官指路！`;
  return { title: polishedTitle, story: polishedStory };
}

export function generateSimulatedReply(partnerName: string, userMessage: string): string {
  if (userMessage.includes('耳机') || userMessage.includes('降噪')) {
    return '我最后忍住了！先去朋友那借戴了两天，发现确实通勤离不开，准备蹲大促或者 95 新二手直接冲。';
  }
  if (userMessage.includes('富士') || userMessage.includes('相机')) {
    return '听劝先花 150 块租了一个周末，拍完发现挂脖子上真有点沉，直接帮我省下三千多！';
  }
  if (userMessage.includes('拔草') || userMessage.includes('平替')) {
    return '快甩卡片过来！我最擅长帮人拆穿直播间滤镜和找 1/3 价格的硬核平替。';
  }
  if (userMessage.includes('洗眼镜') || userMessage.includes('小家电') || userMessage.includes('空气炸锅')) {
    return '哈哈哈哈太真实了，超声波洗眼镜机买回来前三天洗了一切，第四天就开始在浴室吃灰！';
  }
  const pool = [
    `同频了！下次想花大钱前直接把商品卡甩给我，${partnerName} 免费帮你泼冷水。`,
    '这个思路太清醒了，咱们消费观简直在一条潜流里！你最近还有在纠结的购物车吗？',
    '哈哈我也这么想，省下来的钱拿去吃顿好的或者存着更有安全感。',
  ];
  return pool[userMessage.length % pool.length];
}
