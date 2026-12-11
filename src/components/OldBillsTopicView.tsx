import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, Flame, Users } from 'lucide-react';
import { UserAvatar } from './UserAvatar';

export interface BillEntryComment {
  id: string;
  author: string;
  itemName: string;
  price: string;
  note: string;
  dateLabel: string;
  resonates: number;
}

export interface BillTopicItem {
  id: string;
  topicTitle: string;
  participantsText: string;
  topicTag: string;
  itemName: string;
  itemPrice: string;
  itemRoast: string;
  itemImage: string;
  itemDate: string;
  itemStamp: string;
  topicSummary: string;
  entries: BillEntryComment[];
}

export const EDITOR_BILL_TOPICS: BillTopicItem[] = [
  {
    id: 'topic-upcycle-tax',
    topicTitle: '晒出你在经济上行期购买的智商税宝贝',
    participantsText: '3,842人已参与',
    topicTag: '#晒出你在经济上行期购买的智商税宝贝',
    itemName: '家用射频美容仪',
    itemPrice: '¥2,999',
    itemRoast: '当年咬牙分期，如今吃灰两年',
    itemImage: './stickers/bill-beauty-device.png',
    itemDate: '2022.11.11',
    itemStamp: '吃灰两年',
    topicSummary: '当年以为花钱就能变自律、变精致，回头翻账单才发现全是为情绪买单。晒出你的“上行期遗产”，一起清醒回血。',
    entries: [
      {
        id: 'e-1',
        author: '林小满',
        itemName: '家用射频美容仪',
        price: '¥2,999',
        note: '直播间喊最后 100 台咬牙 12 期免息冲的，坚持用了 5 天嫌涂凝胶太黏，现在连充电线都找不到了。',
        dateLabel: '2小时前',
        resonates: 186,
      },
      {
        id: 'e-2',
        author: '可乐加冰',
        itemName: '进口椭圆机',
        price: '¥4,580',
        note: '买回来第一周跑了三次，后面两年一直是客厅最贵的实木晾衣架，搬家还倒贴 200 块请师傅抬。',
        dateLabel: '5小时前',
        resonates: 142,
      },
      {
        id: 'e-3',
        author: '陆野',
        itemName: '旗舰降噪头戴耳机',
        price: '¥2,699',
        note: '以为戴上就能在咖啡馆高效办公，结果夹头又闷耳，最后每天戴的还是 299 的入耳式。',
        dateLabel: '昨天',
        resonates: 94,
      },
    ],
  },
  {
    id: 'topic-promo-addon',
    topicTitle: '翻出你买过最后悔的一笔大促凑单',
    participantsText: '1,954人已参与',
    topicTag: '#翻出你买过最后悔的一笔大促凑单',
    itemName: '凑单冷门香薰礼盒',
    itemPrice: '¥328',
    itemRoast: '为了满300减50硬凑，至今没拆封',
    itemImage: './stickers/bill-candle-gift.png',
    itemDate: '2024.06.18',
    itemStamp: '至今未拆',
    topicSummary: '为了省那 50 块满减，硬凑了一堆原本根本不会买的东西。来晒晒你最离谱的凑单战利品。',
    entries: [
      {
        id: 'e-4',
        author: '岛屿买手',
        itemName: '冷门木质香薰礼盒',
        price: '¥328',
        note: '本来只买 180 块日用品，为了凑满 300 减 50 随手塞进购物车，味道浓到头晕，塑封都没撕。',
        dateLabel: '1小时前',
        resonates: 118,
      },
      {
        id: 'e-5',
        author: '拆签老炮',
        itemName: '6 支装限定护手霜',
        price: '¥169',
        note: '算完优惠单支便宜 6 块钱觉得赚爆，结果放过期了 4 支，净亏一百多。',
        dateLabel: '4小时前',
        resonates: 73,
      },
      {
        id: 'e-6',
        author: '冷面阿哲',
        itemName: '便携手动磨豆机',
        price: '¥249',
        note: '凑单时幻想周末露营现磨手冲，现实是连露营装备都还没买，磨豆机在柜子里落灰。',
        dateLabel: '昨天',
        resonates: 65,
      },
    ],
  },
  {
    id: 'topic-dusty-appliance',
    topicTitle: '哪件小家电买完三天就彻底吃灰',
    participantsText: '2,619人已参与',
    topicTag: '#哪件小家电买完三天就彻底吃灰',
    itemName: '多功能三明治早餐机',
    itemPrice: '¥459',
    itemRoast: '用了两次嫌洗烤盘太麻烦',
    itemImage: './stickers/bill-breakfast-maker.png',
    itemDate: '2023.09.20',
    itemStamp: '仅用两次',
    topicSummary: '买前想象每天早起十分钟精致西式早餐，买后发现洗刷烤盘比做饭还累。说说你的吃灰小家电冠军。',
    entries: [
      {
        id: 'e-7',
        author: '林小满',
        itemName: '多功能三明治早餐机',
        price: '¥459',
        note: '华夫饼盘、三明治盘配齐了四套，做了两次芝士漏进缝里刷了二十分钟，直接打入冷宫。',
        dateLabel: '3小时前',
        resonates: 204,
      },
      {
        id: 'e-8',
        author: '周屿',
        itemName: '全自动便携榨汁杯',
        price: '¥219',
        note: '刀片太难洗还只能榨软水果，第三天就回到楼下买 12 块现榨橙汁了。',
        dateLabel: '6小时前',
        resonates: 129,
      },
      {
        id: 'e-9',
        author: '鹿屿',
        itemName: '迷你酸奶发酵机',
        price: '¥158',
        note: '发酵 8 小时做出来一盒，算上菌粉和牛奶比超市买的还贵，用完一次再没插过电。',
        dateLabel: '昨天',
        resonates: 87,
      },
    ],
  },
];

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 1, 3, 1, 1, 2];

interface OldBillsTopicViewProps {
  onOpenReceiptPublisher: (topicTag: string) => void;
  onDetailOpenChange?: (open: boolean) => void;
  autoOpenTopicId?: string | null;
  onConsumeAutoOpenTopic?: () => void;
}

export const OldBillsTopicView: React.FC<OldBillsTopicViewProps> = ({
  onOpenReceiptPublisher,
  onDetailOpenChange,
  autoOpenTopicId,
  onConsumeAutoOpenTopic,
}) => {
  const [activeDetail, setActiveDetail] = useState<BillTopicItem | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [resonatedIds, setResonatedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    return () => {
      onDetailOpenChange?.(false);
    };
  }, [onDetailOpenChange]);

  useEffect(() => {
    if (!autoOpenTopicId) return;
    const topic = EDITOR_BILL_TOPICS.find((t) => t.id === autoOpenTopicId);
    if (topic) {
      openDetail(topic);
    }
    onConsumeAutoOpenTopic?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenTopicId]);

  const openDetail = (topic: BillTopicItem) => {
    setIsClosing(false);
    setActiveDetail(topic);
    onDetailOpenChange?.(true);
  };

  const closeDetail = () => {
    if (isClosing) return;
    setIsClosing(true);
    onDetailOpenChange?.(false);
    window.setTimeout(() => {
      setActiveDetail(null);
      setIsClosing(false);
    }, 240);
  };

  const toggleResonate = (entryId: string) => {
    setResonatedIds((prev) => ({ ...prev, [entryId]: !prev[entryId] }));
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Vertical Snap Feed of Old Bills Topic Cards */}
      <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-[#FAFAFC]">
        {EDITOR_BILL_TOPICS.map((topic) => (
          <section
            key={topic.id}
            className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
          >
            {/* Rounded Big Card with Warm Honey-Amber Radial Sky */}
            <div
              style={{
                background: 'radial-gradient(circle at 50% 34%, #FFFDF7 0%, #FFF4D9 52%, #FBE4B0 100%)',
              }}
              className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(148,96,24,0.10)] flex flex-col overflow-hidden"
            >
              {/* Upper Stage (Clickable Hotzone Aligned with FeedView!) */}
              <div
                onClick={() => openDetail(topic)}
                className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center px-4 pt-5 pb-2 cursor-pointer"
              >
                {/* Layer 1 (z-0): Giant Vertical-Gradient Background Word 'Bills' */}
                <div
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'linear-gradient(180deg, rgba(206, 142, 54, 0.44) 0%, rgba(206, 142, 54, 0.08) 100%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                    fontSize: '104px',
                  }}
                  className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
                >
                  Bills
                </div>

                {/* Layer 2 (z-10): Tilted Paper Bill Ticket (No Editor Pill, Concrete Item + Transparent PNG) */}
                <div className="relative z-10 w-full max-w-[306px] mt-9 animate-sticker-float">
                  <div className="relative -rotate-[2.5deg] rounded-[18px] bg-[#FCF9F1] border border-white/95 shadow-[0_16px_32px_rgba(145,94,24,0.14)] px-5 pt-4 pb-3.5 text-center overflow-hidden">
                    {/* Left & Right Ticket Punch Notches */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner"
                    />

                    {/* Transparent-Background Product PNG Seamlessly Embedded on Ticket Paper */}
                    <div className="h-[92px] flex items-center justify-center">
                      <img
                        src={topic.itemImage}
                        alt={topic.itemName}
                        className="max-h-[88px] max-w-[136px] w-auto h-auto object-contain select-none pointer-events-none drop-shadow-[0_6px_12px_rgba(120,82,30,0.16)]"
                      />
                    </div>

                    {/* Concrete Product Name + Price */}
                    <h3 className="mt-2.5 font-display text-[17.5px] font-black text-[#1B1814] leading-snug tracking-[-0.015em] tabular-nums">
                      {topic.itemName} · <span className="text-[#C97C1E]">{topic.itemPrice}</span>
                    </h3>

                    {/* Short Candid Post-Purchase Roast */}
                    <p className="mt-1 text-[12px] font-medium text-[#7A7062] leading-snug">
                      {topic.itemRoast}
                    </p>

                    {/* Dashed Perforation Divider + Warm Barcode Strip */}
                    <div className="mt-3.5 pt-3 border-t border-dashed border-[#D8CBB8]">
                      <div
                        aria-hidden="true"
                        className="mx-auto w-[62%] h-[17px] flex items-stretch justify-between gap-[1.5px] opacity-40"
                      >
                        {BARCODE_WIDTHS.map((w, i) => (
                          <span key={i} className="bg-[#7D6B55] rounded-[0.5px]" style={{ flex: w }} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Warm Amber-Caramel Wave Banner + Restored Pure-White Circular Arrow Button */}
              <div className="relative shrink-0">
                <svg
                  viewBox="0 0 360 32"
                  preserveAspectRatio="none"
                  className="block w-full h-[28px] -mb-[1px]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`billsWaveGrad-${topic.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D98D32" />
                      <stop offset="100%" stopColor="#CC8026" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z"
                    fill="#F0CD92"
                    fillOpacity="0.72"
                  />
                  <path
                    d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z"
                    fill={`url(#billsWaveGrad-${topic.id})`}
                  />
                </svg>

                <div
                  style={{ background: 'linear-gradient(90deg, #D98D32 0%, #CC8026 100%)' }}
                  className="relative px-5 pt-2.5 pb-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div onClick={() => openDetail(topic)} className="min-w-0 flex-1 cursor-pointer">
                      <h2 className="font-display text-[17.5px] font-black text-white tracking-[-0.015em] leading-snug truncate">
                        {topic.topicTitle}
                      </h2>
                      <p className="mt-1 text-[13px] font-medium text-white/88 tabular-nums truncate">
                        {topic.participantsText}
                      </p>
                    </div>

                    <button
                      onClick={() => openDetail(topic)}
                      aria-label="查看旧账单话题详情"
                      style={{ color: '#CC8026' }}
                      className="shrink-0 w-11 h-11 rounded-full bg-white shadow-[0_10px_24px_rgba(17,19,24,0.16)] flex items-center justify-center active:scale-92 transition-transform"
                    >
                      <ArrowUpRight className="w-5 h-5" strokeWidth={2.4} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Strictly 1 Full-Width Primary Pill Button Below Card: 晒账单 */}
            <div className="mt-3 shrink-0">
              <button
                onClick={() => onOpenReceiptPublisher(topic.topicTag)}
                className="w-full h-[50px] rounded-full bg-[#D98D32] hover:bg-[#CB8026] text-white font-display text-[15.5px] font-extrabold shadow-[0_10px_22px_rgba(217,141,50,0.3)] active:scale-97 transition-all"
              >
                晒账单
              </button>
            </div>
          </section>
        ))}
      </div>

      {/* ==================== LEVEL-2 DETAIL PAGE: OLD BILLS TOPIC & CONFESSIONS (Exact DetailModal Header Style!) ==================== */}
      {activeDetail && (
        <div
          style={{
            background: 'radial-gradient(circle at 50% 34%, #FFFDF7 0%, #FFF4D9 52%, #FBE4B0 100%)',
          }}
          className={`absolute inset-0 z-[70] flex flex-col overflow-hidden ${
            isClosing ? 'animate-lumo-backdrop-out pointer-events-none' : 'animate-lumo-backdrop'
          }`}
        >
          {/* Top Floating Nav Bar (Exact Match to DetailModal: Glass Back + Centered 拆签. + Right Pill) */}
          <div className="relative z-30 pt-[44px] sm:pt-[48px] px-5 flex items-center justify-between shrink-0">
            <button
              onClick={closeDetail}
              aria-label="返回"
              className="lumo-glass-pill w-10 h-10 rounded-full text-[#0D0E12] flex items-center justify-center active:scale-95 transition-transform"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.4} />
            </button>

            <span className="font-watermark text-[17px] font-extrabold tracking-[-0.03em] text-[#0D0E12]">
              拆签.
            </span>

            <button
              onClick={() => {
                const tag = activeDetail.topicTag;
                setActiveDetail(null);
                onDetailOpenChange?.(false);
                onOpenReceiptPublisher(tag);
              }}
              aria-label="晒账单参与"
              className="lumo-glass-pill w-10 h-10 rounded-full text-[#0D0E12] flex items-center justify-center active:scale-95 transition-transform relative"
            >
              <Users className="w-4 h-4" strokeWidth={2.1} />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0D0E12] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {activeDetail.entries.length}
              </span>
            </button>
          </div>

          {/* Scrollable Two-Stage Body: Light Amber Hero -> Full-Bleed Wave -> Pure White Discussion Feed */}
          <div className="flex-1 overflow-y-auto no-scrollbar pb-[92px]">
            {/* Top Title Row — Directly on Light Gradient, Exact DetailModal Typography */}
            <div className="px-5 pt-4 pb-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-display font-bold tracking-[0.08em] uppercase text-[#646A78]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D98D32]" />
                  <span>晒账单</span>
                </span>
                <span>入手价</span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h1 className="font-display text-[23px] font-black tracking-[-0.025em] text-[#0D0E12] leading-tight truncate">
                  {activeDetail.itemName}
                </h1>
                <span className="shrink-0 font-display text-[24px] font-black tracking-[-0.02em] text-[#0D0E12] tabular-nums">
                  {activeDetail.itemPrice}
                </span>
              </div>
            </div>

            {/* Middle Hero Visual + Floating Left Specs + Floating Right Stat (ZERO white box!) */}
            <div className="relative h-[200px] px-5 flex items-center justify-between overflow-visible">
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, rgba(206, 142, 54, 0.34) 0%, rgba(206, 142, 54, 0.04) 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  fontSize: '94px',
                }}
                className="pointer-events-none absolute inset-x-0 px-3 top-[42%] -translate-y-1/2 text-center font-display font-extrabold tracking-[-0.035em] leading-none select-none whitespace-nowrap z-[5]"
              >
                Bills
              </div>

              <div className="relative z-10 space-y-2.5 text-[11.5px] font-semibold text-[#646A78] w-[86px] shrink-0">
                <div>
                  <div className="text-[10.5px] text-[#7D8291]">下单</div>
                  <div className="font-mono text-[12.5px] font-extrabold text-[#0D0E12] mt-0.5">
                    {activeDetail.itemDate}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] text-[#7D8291]">状态</div>
                  <div className="font-display text-[13px] font-extrabold text-[#0D0E12] mt-0.5">
                    {activeDetail.itemStamp}
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex-1 flex flex-col items-center justify-center animate-lumo-hero-drop">
                <img
                  src={activeDetail.itemImage}
                  alt={activeDetail.itemName}
                  className="h-[136px] w-auto object-contain drop-shadow-[0_12px_20px_rgba(128,84,26,0.18)]"
                />
              </div>

              <div className="relative z-10 w-[82px] shrink-0 text-right space-y-0.5">
                <div className="font-display text-[24px] font-black text-[#C97C1E] tabular-nums leading-none">
                  96%
                </div>
                <div className="text-[11px] font-bold text-[#646A78]">吃灰指数</div>
              </div>
            </div>

            {/* Stage 2: Full-Bleed Amber Wave Carrying Topic Headline & Prompt */}
            <div className="relative -mt-4">
              <svg
                viewBox="0 0 360 28"
                preserveAspectRatio="none"
                className="block w-full h-[24px] -mb-[1px]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="detailBillWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#D98D32" />
                    <stop offset="100%" stopColor="#CC8026" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,16 C80,28 160,4 250,16 C300,22 335,10 360,14 L360,28 L0,28 Z"
                  fill="url(#detailBillWaveGrad)"
                />
              </svg>
              <div
                style={{ background: 'linear-gradient(90deg, #D98D32 0%, #CC8026 100%)' }}
                className="px-5 pt-2 pb-5 text-white space-y-1.5"
              >
                <div className="font-display text-[17px] font-black leading-snug">
                  {activeDetail.topicTitle}
                </div>
                <p className="text-[12.5px] text-white/90 leading-relaxed">
                  {activeDetail.topicSummary}
                </p>
              </div>
            </div>

            {/* Stage 3: Pure White Clean Discussion Stream of User Old Bills */}
            <div className="bg-white px-5 pt-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[15px] font-extrabold text-[#181B24]">
                  买手旧账单实录（{activeDetail.entries.length}）
                </h2>
                <span className="text-[11.5px] font-semibold text-[#8A909E]">按共鸣排序</span>
              </div>

              <div className="divide-y divide-black/6">
                {activeDetail.entries.map((entry) => {
                  const resonated = Boolean(resonatedIds[entry.id]);
                  const count = entry.resonates + (resonated ? 1 : 0);
                  return (
                    <div key={entry.id} className="py-4 first:pt-1 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UserAvatar
                            seed={entry.author}
                            alt={entry.author}
                            className="w-9 h-9 ring-1 ring-black/6 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-bold text-[#181B24] truncate">
                              {entry.author}
                            </div>
                            <div className="text-[11px] text-[#8A909E]">{entry.dateLabel}</div>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-full bg-[#FFF6E6] text-[#B56E14] font-display text-[11.5px] font-extrabold tabular-nums shrink-0">
                          {entry.itemName} · {entry.price}
                        </span>
                      </div>

                      <p className="text-[13.5px] text-[#353945] leading-relaxed pl-[46px]">
                        {entry.note}
                      </p>

                      <div className="pl-[46px] flex items-center justify-end">
                        <button
                          onClick={() => toggleResonate(entry.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-bold transition-all active:scale-95 ${
                            resonated
                              ? 'bg-[#D98D32] text-white'
                              : 'bg-[#F6F4EF] text-[#7A6B58] hover:bg-[#EFEAE0]'
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5" />
                          <span>同款踩坑 · {count}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Fixed Bottom Bar: Publish Own Old Bill into Current Topic */}
          <div className="absolute inset-x-0 bottom-0 z-20 px-4 pt-3 pb-6 bg-white/95 backdrop-blur-xl border-t border-black/6">
            <button
              onClick={() => {
                const tag = activeDetail.topicTag;
                setActiveDetail(null);
                onDetailOpenChange?.(false);
                onOpenReceiptPublisher(tag);
              }}
              className="w-full h-[48px] rounded-full bg-[#D98D32] hover:bg-[#CB8026] text-white font-display text-[15px] font-extrabold shadow-[0_10px_22px_rgba(217,141,50,0.28)] active:scale-98 transition-all"
            >
              晒出我的旧账单
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
