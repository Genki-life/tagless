import React, { useState } from 'react';
import { Award, ShoppingBag, MessageCircle, X, GraduationCap, Check, Flame } from 'lucide-react';
import { ChatThread, FeedCard, HistoryDiveCard, UserProfile } from '../types';
import { BellCurveSvg } from './BellCurveSvg';

interface ProfileViewProps {
  user: UserProfile;
  historyDives: HistoryDiveCard[];
  myCards: FeedCard[];
  buddies: ChatThread[];
  onRedeem: (item: 'boost' | 'emergency' | 'pk', cost: number) => void;
  onCompleteCategoryQuiz: (cat: string) => void;
  onOpenCardDetail: (card: FeedCard) => void;
  onOpenBuddyChat: (threadId: string) => void;
  onOpenBombParty: () => void;
}

const WEEK_TREND = [
  { day: '三', depth: 1820, done: true },
  { day: '四', depth: 2460, done: true },
  { day: '五', depth: 3890, done: true },
  { day: '六', depth: 1950, done: true },
  { day: '日', depth: 3180, done: true },
  { day: '一', depth: 3420, done: true },
  { day: '今', depth: 3600, done: false },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  historyDives,
  myCards,
  buddies,
  onRedeem,
  onCompleteCategoryQuiz,
  onOpenCardDetail,
  onOpenBuddyChat,
  onOpenBombParty,
}) => {
  const [subTab, setSubTab] = useState<'dives' | 'wishes' | 'buddies'>('dives');
  const [showStore, setShowStore] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [previewDive, setPreviewDive] = useState<HistoryDiveCard | null>(null);

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto no-scrollbar pb-[96px] relative">
      <div className="px-5 pt-3 space-y-4">
        {/* Phantom-inspired Compact Header: Avatar + Inline 3 Metrics + Dual Pill CTAs */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#111318]">{user.name}</h1>
                <span className="px-2 py-0.5 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                  {user.rankTitle}
                </span>
              </div>
              <div className="text-[12px] text-[#646A78] mt-0.5">
                {user.handle} · {user.city}
              </div>
            </div>
            <button
              onClick={onOpenBombParty}
              className="px-3 py-1.5 rounded-full bg-[#FCEFE4] text-[#111318] text-[12px] font-semibold inline-flex items-center gap-1 active:scale-95"
            >
              <Flame className="w-3.5 h-3.5 text-[#F59E3F]" />
              <span>炸弹房</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#111318] text-white flex items-center justify-center text-[20px] font-semibold shrink-0">
              {user.avatarChar}
            </div>
            <div className="flex-1 grid grid-cols-3 gap-2">
              <button onClick={() => setShowStore(true)} className="text-left">
                <div className="text-[11px] text-[#646A78]">清醒值</div>
                <div className="text-[17px] font-semibold text-[#111318] tabular-nums mt-0.5">
                  {user.clarityPoints}
                </div>
              </button>
              <div className="text-left">
                <div className="text-[11px] text-[#646A78]">帮人省钱</div>
                <div className="text-[17px] font-semibold text-[#111318] tabular-nums mt-0.5">
                  ¥{user.helpedSavedAmount.toLocaleString()}
                </div>
              </div>
              <div className="text-left">
                <div className="text-[11px] text-[#646A78]">消费搭子</div>
                <div className="text-[17px] font-semibold text-[#111318] tabular-nums mt-0.5">
                  {buddies.length} 位
                </div>
              </div>
            </div>
          </div>

          {/* Phantom-style Dual Action Pills */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setShowStore(true)}
              className="h-10 rounded-full bg-[#111318] text-white text-[13px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>清醒值商店</span>
            </button>
            <button
              onClick={() => setShowCertModal(true)}
              className="h-10 rounded-full bg-[#F4F5F8] text-[#111318] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-[0.98] border border-[#EAECEF]"
            >
              <GraduationCap className="w-4 h-4" />
              <span>垂类认证包</span>
            </button>
          </div>
        </div>

        {/* Sweatcoin-inspired 7-Day Dive Streak & Depth Trend Card */}
        <div className="rounded-[22px] bg-[#F7F8FA] border border-[#EAECEF] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#111318]">7 日深潜曲线</span>
            <span className="text-[11px] font-medium text-[#646A78] tabular-nums">
              累计 {user.totalDiveKm}km · 40%答题 + 60%采纳
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEK_TREND.map((item) => (
              <div key={item.day} className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] text-[#646A78]">{item.day}</span>
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    item.done ? 'border-[#111318] bg-white' : 'border-dashed border-[#C7CCD6]'
                  }`}
                >
                  {item.done && <span className="w-2 h-2 rounded-full bg-[#111318]" />}
                </div>
              </div>
            ))}
          </div>

          {/* Smooth Trend Sparkline SVG */}
          <svg viewBox="0 0 280 46" className="w-full h-11 overflow-visible">
            <path
              d="M 10 34 C 35 28, 55 24, 90 10 C 120 32, 155 18, 190 14 C 225 12, 245 14, 270 11"
              fill="none"
              stroke="#111318"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {[
              [10, 34],
              [55, 24],
              [90, 10],
              [135, 28],
              [180, 16],
              [225, 13],
              [270, 11],
            ].map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={i === 6 ? 4 : 3}
                fill={i === 6 ? '#F59E3F' : '#111318'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-1.5">
          {(
            [
              ['dives', `深海战绩 (${historyDives.length})`],
              ['wishes', `心愿结案 (${myCards.length})`],
              ['buddies', `消费搭子 (${buddies.length})`],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setSubTab(k)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                subTab === k
                  ? 'bg-[#111318] text-white border-[#111318]'
                  : 'bg-white text-[#646A78] border-[#EAECEF]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sub-Tab 1: Fixed-Height 2-Column Gallery */}
        {subTab === 'dives' && (
          <div className="grid grid-cols-2 gap-2.5 pb-2">
            {historyDives.map((item) => (
              <button
                key={item.id}
                onClick={() => setPreviewDive(item)}
                style={{ backgroundColor: item.surfaceColor }}
                className="h-[138px] rounded-[20px] p-3.5 flex flex-col justify-between text-left border border-black/4 active:scale-[0.98] transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full bg-white text-[#111318] text-[10px] font-semibold">
                    {item.dateLabel}
                  </span>
                  <span className="w-8 h-8 rounded-full border-[1.5px] border-[#111318] flex items-center justify-center text-[10px] font-semibold text-[#111318] tabular-nums">
                    {Math.round(item.percentileNum)}%
                  </span>
                </div>
                <div>
                  <div className="text-[19px] font-semibold text-[#111318] tabular-nums leading-tight">
                    {item.depthMeters.toLocaleString()}m
                  </div>
                  <div className="text-[11px] text-[#111318]/65 mt-0.5">
                    {item.category} · {item.rankTitle}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Sub-Tab 2: My Wishes & Settlement */}
        {subTab === 'wishes' && (
          <div className="space-y-2.5 pb-2">
            {myCards.map((c) => (
              <button
                key={c.id}
                onClick={() => onOpenCardDetail(c)}
                className="w-full rounded-[18px] p-3.5 bg-white border border-[#EAECEF] flex items-center justify-between text-left active:scale-[0.99]"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-[14px] font-semibold text-[#111318] truncate">{c.title}</div>
                  <div className="text-[12px] text-[#646A78] mt-0.5 tabular-nums">
                    {c.price ? `¥${c.price.toLocaleString()} · ` : ''}
                    {c.category}
                  </div>
                </div>
                <span className="shrink-0 px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium">
                  {c.settlement ? c.settlement.label : '去结案'}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Sub-Tab 3: Long-term Buddies */}
        {subTab === 'buddies' && (
          <div className="space-y-2.5 pb-2">
            {buddies.map((b) => (
              <div
                key={b.id}
                className="rounded-[18px] bg-white border border-[#EAECEF] p-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    style={{ backgroundColor: b.avatarBg }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-[14px] font-semibold shrink-0 ${
                      b.avatarBg === '#111318' ? 'text-white' : 'text-[#111318]'
                    }`}
                  >
                    {b.avatarChar}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[#111318]">{b.title}</div>
                    <div className="text-[12px] text-[#646A78] tabular-nums">
                      共同省钱 ¥{(b.sharedSaved || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenBuddyChat(b.id)}
                  className="px-3.5 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>发消息</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clarity Points Store Sheet */}
      {showStore && (
        <div className="absolute inset-0 z-50 bg-[#111318]/40 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-[28px] p-5 space-y-3 max-h-[82%] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[16px] font-semibold text-[#111318]">清醒值兑换商店</div>
                <div className="text-[12px] text-[#646A78] tabular-nums">当前可用：{user.clarityPoints} 清醒值</div>
              </div>
              <button
                onClick={() => setShowStore(false)}
                aria-label="关闭兑换商店"
                className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318]"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {[
              { id: 'boost' as const, title: '心愿单加急置顶卡', desc: '优先推送给 50 位在线判官', cost: 50, owned: user.boostCards },
              { id: 'emergency' as const, title: '垂类买手 1v1 急诊券', desc: '免消耗发起 15 分钟限时大额急诊', cost: 20, owned: user.emergencyTickets },
              { id: 'pk' as const, title: 'A/B 高级对比特权卡', desc: '解锁多维度参数 PK 对比视图', cost: 15, owned: user.pkCards },
            ].map((item) => (
              <div key={item.id} className="rounded-[18px] bg-[#F7F8FA] border border-[#EAECEF] p-3.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[14px] font-semibold text-[#111318]">
                    {item.title} <span className="text-[11px] font-normal text-[#646A78]">(已有 {item.owned})</span>
                  </div>
                  <div className="text-[12px] text-[#646A78] mt-0.5">{item.desc}</div>
                </div>
                <button
                  onClick={() => onRedeem(item.id, item.cost)}
                  disabled={user.clarityPoints < item.cost}
                  className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#111318] disabled:bg-[#111318]/25 text-white text-[12px] font-medium tabular-nums"
                >
                  {item.cost} 兑换
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Certification Pack Modal */}
      {showCertModal && (
        <div className="absolute inset-0 z-50 bg-[#111318]/40 backdrop-blur-xs flex items-center justify-center p-5">
          <div className="w-full bg-white rounded-[26px] p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-semibold text-[#111318]">垂类买手认证题包</div>
              <button
                onClick={() => setShowCertModal(false)}
                aria-label="关闭认证题包"
                className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[12px] text-[#646A78] leading-relaxed">
              通过垂类暗病与平替实测，解锁对应品类鉴宝师徽章，提升 1v1 急诊匹配权重。
            </p>
            {['数码 3C 二手验机', '居家小家电防吃灰', '送礼选品避雷'].map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  onCompleteCategoryQuiz(cat);
                  setShowCertModal(false);
                }}
                className="w-full p-3.5 rounded-[16px] bg-[#F7F8FA] border border-[#EAECEF] hover:bg-[#EBF0FC] flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#111318]" />
                  <span className="text-[13px] font-semibold text-[#111318]">{cat}</span>
                </div>
                <span className="text-[11px] font-medium text-[#646A78] inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> 模拟通关 +25
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* History Dive Preview Modal */}
      {previewDive && (
        <div
          onClick={() => setPreviewDive(null)}
          className="absolute inset-0 z-50 bg-[#111318]/45 backdrop-blur-xs flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ backgroundColor: previewDive.surfaceColor }}
            className="w-full rounded-[26px] p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-semibold tabular-nums">
                {previewDive.percentileText}
              </span>
              <button
                onClick={() => setPreviewDive(null)}
                aria-label="关闭历史战绩"
                className="w-8 h-8 rounded-full bg-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[28px] font-semibold text-[#111318] tabular-nums">
              {previewDive.depthMeters.toLocaleString()}m · {previewDive.rankTitle}
            </div>
            <BellCurveSvg
              percentileNum={previewDive.percentileNum}
              depthMeters={previewDive.depthMeters}
              percentileText={previewDive.percentileText}
            />
          </div>
        </div>
      )}
    </div>
  );
};
