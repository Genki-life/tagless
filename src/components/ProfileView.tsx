import { commentCount } from '../utils/comments';
import React, { useState } from 'react';
import { Award, ShoppingBag, MessageCircle, X, GraduationCap, Check, Flame } from 'lucide-react';
import { ChatThread, FeedCard, HistoryDiveCard, UserProfile } from '../types';
import { BellCurveSvg } from './BellCurveSvg';
import { UserAvatar } from './UserAvatar';

interface ProfileViewProps {
  user: UserProfile;
  historyDives: HistoryDiveCard[];
  myCards: FeedCard[];
  watchedCards: FeedCard[];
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
  watchedCards,
  buddies,
  onRedeem,
  onCompleteCategoryQuiz,
  onOpenCardDetail,
  onOpenBuddyChat,
  onOpenBombParty,
}) => {
  const [subTab, setSubTab] = useState<'dives' | 'wishes' | 'watching' | 'buddies'>('dives');
  const [showStore, setShowStore] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [previewDive, setPreviewDive] = useState<HistoryDiveCard | null>(null);

  return (
    <div className="flex-1 flex flex-col bg-[#F5F5F7] overflow-y-auto no-scrollbar pb-[calc(var(--dock-height)+44px)] relative">
      <div className="px-5 pt-4 space-y-6">
        {/* Minimal Airy Header: Avatar + Core Metrics + Short 2-3 Char Action Pills */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-[24px] font-black tracking-[-0.025em] text-[#0D0E12]">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#0D0E12] text-white text-[11px] font-bold">
                {user.rankTitle}
              </span>
            </div>
            <button
              onClick={onOpenBombParty}
              className="lumo-glass-pill px-3.5 py-1.5 rounded-full text-[#0D0E12] font-display text-[12px] font-bold inline-flex items-center gap-1 active:scale-95"
            >
              <Flame className="w-3.5 h-3.5 text-[#E8A328]" />
              <span>炸弹房</span>
            </button>
          </div>

          <div className="flex items-center gap-5">
            <UserAvatar
              seed={user.name || user.avatarChar}
              alt={user.name}
              className="w-15 h-15 ring-2 ring-white shadow-[0_8px_20px_rgba(13,14,18,0.12)]"
            />
            <div className="flex-1 grid grid-cols-3 gap-2">
              <button onClick={() => setShowStore(true)} className="text-left">
                <div className="text-[11px] text-[#646A78]">清醒值</div>
                <div className="font-display text-[20px] font-black text-[#0D0E12] tabular-nums mt-0.5">
                  {user.clarityPoints}
                </div>
              </button>
              <div className="text-left">
                <div className="text-[11px] text-[#646A78]">帮省</div>
                <div className="font-display text-[20px] font-black text-[#0D0E12] tabular-nums mt-0.5">
                  ¥{user.helpedSavedAmount.toLocaleString()}
                </div>
              </div>
              <div className="text-left">
                <div className="text-[11px] text-[#646A78]">搭子</div>
                <div className="font-display text-[20px] font-black text-[#0D0E12] tabular-nums mt-0.5">
                  {buddies.length}
                </div>
              </div>
            </div>
          </div>

          {/* Dual Minimal Action Pills */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowStore(true)}
              className="h-11 rounded-full bg-[#0D0E12] text-white font-display text-[14px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_18px_rgba(13,14,18,0.14)] active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>兑换</span>
            </button>
            <button
              onClick={() => setShowCertModal(true)}
              className="lumo-glass-pill h-11 rounded-full text-[#0D0E12] font-display text-[14px] font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <GraduationCap className="w-4 h-4" />
              <span>认证</span>
            </button>
          </div>
        </div>

        {/* Deduplicated 7-Day Dive Check-in Dots ONLY (Zero redundant polyline chart, zero heavy border!) */}
        <div className="rounded-[24px] bg-white p-5 space-y-4 shadow-[0_8px_24px_rgba(17,19,24,0.03)]">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-[15px] font-extrabold text-[#0D0E12]">7 日深潜</span>
            <span className="font-display text-[14px] font-bold text-[#4B50C9] tabular-nums">{user.totalDiveKm} km</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEK_TREND.map((item) => (
              <div key={item.day} className="flex flex-col items-center gap-2">
                <span className="text-[11px] font-medium text-[#8E94A4]">{item.day}</span>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center ${
                    item.done
                      ? 'bg-[#5358D6] text-white shadow-[0_4px_10px_rgba(83,88,214,0.28)]'
                      : 'border-[1.5px] border-dashed border-[#C7CCD6] bg-[#F5F5F7]'
                  }`}
                >
                  {item.done && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              ['dives', `战绩 ${historyDives.length}`],
              ['wishes', `心愿 ${myCards.length}`],
              ['watching', `插眼 ${watchedCards.length}`],
              ['buddies', `搭子 ${buddies.length}`],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setSubTab(k)}
              className={`shrink-0 px-3 py-1.5 rounded-full font-display text-[13px] font-semibold transition-colors ${
                subTab === k ? 'bg-[#0D0E12] text-white' : 'lumo-glass-pill text-[#646A78]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sub-Tab 1: Ultra-Clean 2x2 Scorecard Grid (Big Core Number + Short Title ONLY, generous padding!) */}
        {subTab === 'dives' && (
          <div className="grid grid-cols-2 gap-3.5 pb-2">
            {historyDives.map((item, idx) => {
              const cardGradients = [
                'radial-gradient(circle at 80% 20%, #FFFFFF 0%, #EEF0FF 55%, #DDE1FC 100%)',
                'radial-gradient(circle at 80% 20%, #FFFFFF 0%, #FDF2F6 55%, #F9DCE6 100%)',
                'radial-gradient(circle at 80% 20%, #FFFFFF 0%, #FDF6E2 55%, #F9E6B5 100%)',
                'radial-gradient(circle at 80% 20%, #FFFFFF 0%, #ECF8F1 55%, #D5EEDF 100%)',
              ];
              return (
                <button
                  key={item.id}
                  onClick={() => setPreviewDive(item)}
                  style={{ background: cardGradients[idx % cardGradients.length] }}
                  className="h-[136px] rounded-[24px] p-5 flex flex-col justify-between text-left ring-1 ring-white shadow-[0_8px_22px_rgba(17,19,24,0.04)] active:scale-[0.98] transition-transform"
                >
                  <span className="font-display text-[14px] font-bold text-[#0D0E12]/75">
                    {item.category}
                  </span>
                  <div className="font-display text-[28px] font-black tracking-[-0.03em] text-[#0D0E12] tabular-nums leading-none">
                    {item.depthMeters.toLocaleString()}m
                  </div>
                </button>
              );
            })}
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

        {subTab === 'watching' && (
          <div className="space-y-2.5 pb-2">
            {watchedCards.length === 0 && <p className="py-5 text-center text-sm text-[#646A78]">还没有插眼的帖子</p>}
            {watchedCards.map(card => (
              <button key={card.id} onClick={() => onOpenCardDetail(card)}
                className="block w-full rounded-[18px] border border-[#EAECEF] bg-white p-3.5 text-left">
                <div className="truncate text-[14px] font-semibold">{card.title}</div>
                <div className="mt-1 truncate text-[12px] text-[#646A78]">
                  {card.settlement?.label || card.category}
                  {card.authorUpdates.length > 0 && ` · 作者补充：${card.authorUpdates[card.authorUpdates.length - 1].text}`}
                </div>
                {card.comments[0] && (
                  <div className="mt-1 truncate text-[12px] text-[#646A78]">最新评论：{card.comments[0].content}</div>
                )}
                <div className="mt-1 text-[12px] text-[#646A78]">@{card.author} · {commentCount(card.comments)} 条评论</div>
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
                  <UserAvatar
                    seed={b.title || b.avatarChar}
                    alt={b.title}
                    className="w-10 h-10 ring-1 ring-black/5"
                  />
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
