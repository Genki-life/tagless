import { commentCount } from '../utils/comments';
import React from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, Users, Compass, MessageCircle, User } from 'lucide-react';
import { ChatThread, FeedCard, HistoryDiveCard, UserProfile } from '../types';
import { getCardWaveTheme } from '../utils/cardTheme';
import { StickerArt } from './StickerArt';
import { BellCurveSvg } from './BellCurveSvg';
import { UserAvatar } from './UserAvatar';

interface PanoramaViewProps {
  cards: FeedCard[];
  threads: ChatThread[];
  historyDives: HistoryDiveCard[];
  user: UserProfile;
  onJumpToScreen: (target: 'explore' | 'scorecard' | 'dm' | 'profile') => void;
}

export const PanoramaView: React.FC<PanoramaViewProps> = ({
  cards,
  threads,
  historyDives,
  user,
  onJumpToScreen,
}) => {
  const diveCard = cards[0];
  const wishCard = cards.find((c) => c.type === 'wish') || cards[1] || cards[0];
  const dmThread = threads.find((t) => t.id === 'dm-xiaoman') || threads[0];

  const diveTheme = getCardWaveTheme(diveCard);
  const wishTheme = getCardWaveTheme(wishCard);

  return (
    <div className="flex-1 overflow-auto px-6 py-4 flex items-center justify-center bg-[#F5F5F7]">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 max-w-[1380px] w-full">
        {/* Screen 01: Lumo Botanical Wave Feed */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-[12px] font-bold text-[#0D0E12]">01 · 海浪划卡流</span>
            <button
              onClick={() => onJumpToScreen('explore')}
              className="px-3 py-1 rounded-full bg-[#0D0E12] text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs active:scale-95"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-[#F5F5F7] rounded-[34px] p-3.5 shadow-[0_18px_44px_rgba(17,19,24,0.09)] ring-1 ring-white h-[560px] flex flex-col justify-between overflow-hidden">
            {/* Top Pills */}
            <div className="flex items-center gap-1.5 text-[11px] font-display font-semibold pb-2.5">
              <span className="px-3 py-1 rounded-full bg-[#0D0E12] text-white shadow-xs">推荐</span>
              <span className="px-3 py-1 rounded-full lumo-glass-pill text-[#111318]/80">心愿单</span>
              <span className="px-3 py-1 rounded-full lumo-glass-pill text-[#111318]/80">选哪个</span>
            </div>

            {/* Lumo Wave Hero Card */}
            <div
              style={{ background: diveTheme.skyRadial }}
              className="relative flex-1 rounded-[26px] ring-1 ring-white/90 shadow-[0_14px_32px_rgba(17,19,24,0.07)] flex flex-col justify-between overflow-hidden"
            >
              {/* Gradient Watermark */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage: diveTheme.watermarkGradient,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
                className="pointer-events-none absolute inset-x-[-10px] top-[15%] z-[5] text-center font-watermark text-[74px] font-extrabold tracking-[-0.04em] leading-none select-none whitespace-nowrap"
              >
                {diveTheme.watermark}
              </div>

              <div className="relative z-20 px-3 pt-3 flex items-center justify-between">
                <span className="lumo-glass-pill px-2.5 py-1 rounded-full font-display text-[10px] font-bold text-[#0D0E12]">
                  每日深潜
                </span>
                <span className="lumo-glass-pill w-7 h-7 rounded-full flex items-center justify-center text-[#0D0E12]">
                  <Users className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Cutout Subject Embedded */}
              <div className="relative z-[12] flex-1 flex items-center justify-center -mb-8 translate-y-2 scale-[0.94]">
                <StickerArt card={diveCard} compact />
              </div>

              {/* Silky Wave + Horizontal Liquid Block */}
              <div className="relative z-[18] shrink-0">
                <div className="pointer-events-none absolute -top-[30px] left-[-6%] w-[112%] h-[32px]" aria-hidden="true">
                  <svg viewBox="0 0 420 46" preserveAspectRatio="none" className="w-full h-full">
                    <path
                      d="M0 24 C 48 36, 96 38, 152 24 C 218 8, 258 30, 318 16 C 362 6, 392 14, 420 22 L 420 46 L 0 46 Z"
                      fill={diveTheme.waveBack}
                      fillOpacity="0.86"
                    />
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
                  style={{ background: diveTheme.liquidGradient }}
                  className="px-3.5 py-3 text-white flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-display text-[15px] font-extrabold truncate">{diveCard.title}</div>
                    <div className="text-[10px] text-white/80 truncate mt-0.5">每日 1 次下潜 · 14,208 人参与</div>
                  </div>
                  <span
                    style={{ color: diveTheme.waveFront }}
                    className="shrink-0 w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center"
                  >
                    <ArrowUpRight className="w-4 h-4" strokeWidth={2.4} />
                  </span>
                </div>
              </div>
            </div>

            {/* Dual Buttons (Plan B: Light Gray Secondary + Indigo Primary Pill) */}
            <div className="grid grid-cols-2 gap-2.5 pt-2.5">
              <div className="h-9 rounded-full bg-[#F5F5F7] text-[#666666] font-display text-[11px] font-medium flex items-center justify-center">
                跳过
              </div>
              <div
                style={{ backgroundColor: diveTheme.btnActiveBg }}
                className="h-9 rounded-full text-white font-display text-[11px] font-medium flex items-center justify-center"
              >
                去下潜
              </div>
            </div>

            {/* Liquid-Glass Dock */}
            <div className="flex items-center gap-2 pt-2.5">
              <div className="lumo-dock-glass flex-1 h-11 rounded-full p-1 flex items-center font-display text-[10px] leading-tight">
                <span className="flex-1 h-full rounded-full bg-white/95 shadow-xs text-[#0D0E12] font-bold inline-flex flex-col items-center justify-center gap-0.5">
                  <Compass className="w-3.5 h-3.5" strokeWidth={2.3} />
                  <span>探索</span>
                </span>
                <span className="flex-1 h-full inline-flex flex-col items-center justify-center gap-0.5 text-[#1D2029]/80">
                  <span className="relative inline-flex">
                    <MessageCircle className="w-3.5 h-3.5" strokeWidth={2} />
                    <span className="absolute -top-1 -right-1.5 w-3 h-3 rounded-full bg-[#E35B87] text-white text-[7px] font-bold flex items-center justify-center">
                      5
                    </span>
                  </span>
                  <span>消息</span>
                </span>
                <span className="flex-1 h-full inline-flex flex-col items-center justify-center gap-0.5 text-[#1D2029]/80">
                  <User className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>我的</span>
                </span>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#0D0E12] text-white border-2 border-white/85 shadow-md font-bold flex items-center justify-center">
                +
              </div>
            </div>
          </div>
        </div>

        {/* Screen 02: Lumo Level-2 Hero Detail + Gauge & Bell Curve */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-[12px] font-bold text-[#0D0E12]">02 · 二级转场 & 战绩</span>
            <button
              onClick={() => onJumpToScreen('scorecard')}
              className="px-3 py-1 rounded-full bg-[#0D0E12] text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs active:scale-95"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div
            style={{ background: wishTheme.skyRadial }}
            className="rounded-[34px] shadow-[0_18px_44px_rgba(17,19,24,0.09)] ring-1 ring-white h-[560px] flex flex-col justify-between overflow-hidden"
          >
            {/* Top Bar */}
            <div className="px-3.5 pt-3.5 flex items-center justify-between">
              <span className="lumo-glass-pill w-8 h-8 rounded-full flex items-center justify-center text-[#0D0E12]">
                <ChevronLeft className="w-4 h-4" />
              </span>
              <span className="lumo-glass-pill px-2.5 py-1 rounded-full font-display text-[9px] font-bold tracking-[0.1em] uppercase text-[#0D0E12]">
                {wishTheme.badgeTag}
              </span>
              <span className="lumo-glass-pill w-8 h-8 rounded-full flex items-center justify-center text-[#0D0E12]">
                <Users className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Hero Stage with Watermark & Cutout */}
            <div className="relative h-[154px] px-3 flex items-center justify-between -mb-5">
              <div
                aria-hidden="true"
                style={{
                  backgroundImage: wishTheme.watermarkGradient,
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                }}
                className="pointer-events-none absolute inset-x-[-10px] top-[42%] -translate-y-1/2 text-center font-watermark text-[68px] font-extrabold tracking-[-0.04em] leading-none whitespace-nowrap z-[5]"
              >
                {wishTheme.watermark}
              </div>
              <div className="relative z-20 text-left space-y-1.5">
                <div>
                  <div className="text-[9px] text-[#646A78]">预算</div>
                  <div className="font-display text-[13px] font-extrabold text-[#0D0E12] tabular-nums">
                    ¥{(wishCard.price || 1899).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-[#646A78]">理由</div>
                  <div className="font-display text-[12px] font-extrabold text-[#0D0E12] tabular-nums">
                    {commentCount(wishCard.comments)} 条
                  </div>
                </div>
              </div>
              <div className="relative z-[12] scale-[0.76]">
                <StickerArt card={wishCard} compact />
              </div>
              <div className="relative z-20 flex flex-col items-center">
                <svg viewBox="0 0 100 60" className="w-14 h-9 overflow-visible">
                  <path d="M 10 52 A 40 40 0 0 1 90 52" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
                  <path
                    d="M 10 52 A 40 40 0 0 1 90 52"
                    fill="none"
                    stroke={wishTheme.waveFront}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="126"
                    strokeDashoffset="76"
                  />
                  <circle cx="50" cy="52" r="4.5" fill="#0D0E12" />
                </svg>
                <span className="font-display text-[10px] font-extrabold text-[#0D0E12]">准 36%</span>
              </div>
            </div>

            {/* Rising Silky Wave + White Sheet with Scorecard */}
            <div className="relative z-[18] flex-1 flex flex-col min-h-0">
              <div className="pointer-events-none h-[28px] w-[112%] -ml-[6%] -mb-[1px]" aria-hidden="true">
                <svg viewBox="0 0 420 46" preserveAspectRatio="none" className="w-full h-full">
                  <path
                    d="M0 24 C 48 36, 96 38, 152 24 C 218 8, 258 30, 318 16 C 362 6, 392 14, 420 22 L 420 46 L 0 46 Z"
                    fill={wishTheme.waveBack}
                    fillOpacity="0.86"
                  />
                  <path
                    d="M0 34 C 66 24, 134 40, 214 31 C 288 22, 356 41, 420 30"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.62"
                    strokeWidth="1.4"
                  />
                </svg>
              </div>
              <div style={{ background: wishTheme.liquidGradient }} className="px-4 py-2.5 text-white">
                <div className="font-display text-[15px] font-extrabold truncate">{wishCard.title}</div>
                <div className="text-[10px] text-white/80 truncate">{wishCard.subtitle}</div>
              </div>
              <div className="flex-1 bg-white rounded-t-[24px] -mt-2 p-3.5 flex flex-col justify-between">
                <div className="rounded-[18px] bg-[#EEF0FF] p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-[#0D0E12] text-white font-display text-[9px] font-bold">
                      Top 2.8%
                    </span>
                    <span className="text-[10px] font-semibold text-[#4B50C9]">深海宝藏</span>
                  </div>
                  <div className="font-display text-[17px] font-extrabold text-[#0D0E12] tabular-nums">
                    3,420m · 午夜海沟
                  </div>
                  <BellCurveSvg percentileNum={97.2} depthMeters={3420} percentileText="Top 2.8%" compact />
                </div>
                <div
                  style={{ background: wishTheme.liquidGradient }}
                  className="h-9 rounded-full text-white font-display text-[11px] font-bold flex items-center justify-center shadow-sm"
                >
                  写审判理由
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Screen 03: 1v1 Social DM */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-[12px] font-bold text-[#0D0E12]">03 · 同频 1v1 单聊室</span>
            <button
              onClick={() => onJumpToScreen('dm')}
              className="px-3 py-1 rounded-full bg-[#0D0E12] text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs active:scale-95"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-[#F5F5F7] rounded-[34px] p-4 shadow-[0_18px_44px_rgba(17,19,24,0.09)] ring-1 ring-white h-[560px] flex flex-col justify-between overflow-hidden">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-[15px] font-extrabold text-[#0D0E12]">{dmThread.title}</span>
                <span className="lumo-glass-pill px-2.5 py-0.5 rounded-full font-display text-[10px] font-bold text-[#4B50C9]">
                  96% 同频
                </span>
              </div>
              <div
                style={{ background: diveTheme.skyRadial }}
                className="rounded-[20px] ring-1 ring-white p-3.5 text-[12px] text-[#111318]/80 leading-relaxed shadow-xs"
              >
                <div className="font-display font-bold text-[#4B50C9] text-[10px] uppercase tracking-wider mb-0.5">
                  AI 同频上下文
                </div>
                {dmThread.aiContext}
              </div>
              <div className="bg-white rounded-[18px] p-3 text-[12px] text-[#111318] leading-relaxed max-w-[85%] shadow-xs">
                {dmThread.messages[0]?.text}
              </div>
              <div className="bg-[#0D0E12] text-white rounded-[18px] p-3 text-[12px] ml-auto max-w-[80%] shadow-sm">
                甩个商品给你帮我拔拔草！
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex gap-1.5">
                <span className="px-3 py-1 rounded-full bg-[#0D0E12] text-white font-display text-[10px] font-semibold">
                  甩商品求拔草
                </span>
                <span className="lumo-glass-pill px-3 py-1 rounded-full text-[#0D0E12] font-display text-[10px] font-semibold">
                  结为消费搭子
                </span>
              </div>
              <div className="lumo-glass-pill h-10 rounded-full px-3.5 flex items-center text-[12px] text-[#8E94A4]">
                说点什么…
              </div>
            </div>
          </div>
        </div>

        {/* Screen 04: Profile & Fixed-Ratio Gallery */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="font-display text-[12px] font-bold text-[#0D0E12]">04 · 买手档案 & 画廊</span>
            <button
              onClick={() => onJumpToScreen('profile')}
              className="px-3 py-1 rounded-full bg-[#0D0E12] text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-xs active:scale-95"
            >
              <span>进入交互</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="bg-[#F5F5F7] rounded-[34px] p-4 shadow-[0_18px_44px_rgba(17,19,24,0.09)] ring-1 ring-white h-[560px] flex flex-col justify-between overflow-hidden">
            <div className="space-y-3">
              <div
                style={{ background: diveTheme.skyRadial }}
                className="rounded-[24px] ring-1 ring-white p-3.5 space-y-2.5 shadow-xs"
              >
                <div className="flex items-center gap-2.5">
                  <UserAvatar
                    seed={user.name || user.avatarChar}
                    alt={user.name}
                    className="w-10 h-10 ring-2 ring-white"
                  />
                  <div>
                    <div className="font-display text-[14px] font-extrabold text-[#0D0E12]">{user.name}</div>
                    <div className="text-[11px] font-medium text-[#4B50C9]">{user.rankTitle} · 3,420m</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {user.tags.map((t) => (
                    <span
                      key={t}
                      className="lumo-glass-pill px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-[#0D0E12]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="lumo-glass-pill rounded-[18px] p-3">
                  <div className="text-[10px] text-[#646A78]">清醒值</div>
                  <div className="font-display text-[18px] font-extrabold text-[#0D0E12] tabular-nums">
                    {user.clarityPoints}
                  </div>
                </div>
                <div className="lumo-glass-pill rounded-[18px] p-3">
                  <div className="text-[10px] text-[#646A78]">帮人省钱账本</div>
                  <div className="font-display text-[18px] font-extrabold text-[#0D0E12] tabular-nums">
                    ¥{user.helpedSavedAmount.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {historyDives.slice(0, 2).map((d, i) => {
                  const bg =
                    i === 0
                      ? 'radial-gradient(circle at 80% 20%, #FFFFFF 0%, #EEF0FF 55%, #DDE1FC 100%)'
                      : 'radial-gradient(circle at 80% 20%, #FFFFFF 0%, #FDF2F6 55%, #F9DCE6 100%)';
                  return (
                    <div
                      key={d.id}
                      style={{ background: bg }}
                      className="h-[116px] rounded-[22px] ring-1 ring-white p-4 flex flex-col justify-between shadow-xs"
                    >
                      <span className="font-display text-[12px] font-bold text-[#0D0E12]/70">{d.category}</span>
                      <div className="font-display text-[22px] font-black text-[#0D0E12] tabular-nums leading-none">
                        {d.depthMeters.toLocaleString()}m
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="text-center text-[11px] text-[#8E94A4]">40% 答题眼光 + 60% 社区采纳</div>
          </div>
        </div>
      </div>
    </div>
  );
};
