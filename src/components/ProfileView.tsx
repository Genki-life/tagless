import React, { useState } from 'react';
import { Award, ShoppingBag, MessageCircle, X, GraduationCap, Check, Sparkles } from 'lucide-react';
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
      {/* Top Hero Card (Left-aligned editorial style) */}
      <div className="px-5 pt-3 space-y-3">
        <div className="rounded-[26px] bg-[#EBF0FC] p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#111318] text-white flex items-center justify-center text-[17px] font-semibold shrink-0">
                {user.avatarChar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[17px] font-semibold text-[#111318]">{user.name}</h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                    {user.rankTitle}
                  </span>
                </div>
                <div className="text-[12px] text-[#111318]/65 tabular-nums mt-0.5">
                  {user.handle} · {user.city} · 最深 {user.maxDepth.toLocaleString()}m
                </div>
              </div>
            </div>
          </div>

          {/* Persona Tags */}
          <div className="flex flex-wrap gap-1.5">
            {user.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full bg-white text-[#111318] text-[11px] font-medium"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Dual-Track Composite Weight Bar */}
          <div className="pt-2 border-t border-black/6 flex items-center justify-between text-[11px] text-[#111318]/75">
            <span>段位权重：40% 答题眼光 + 60% 真实社区采纳</span>
            <button
              onClick={() => setShowCertModal(true)}
              className="inline-flex items-center gap-1 font-semibold text-[#111318] underline underline-offset-2"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>垂类认证包</span>
            </button>
          </div>
        </div>

        {/* 4 Core Metric Cards — Strict Jet Black tabular-nums (ZERO random green!) */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => setShowStore(true)}
            className="rounded-[20px] bg-[#F6F7FB] p-3.5 text-left active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center justify-between text-[11px] text-[#646A78]">
              <span>清醒值（点此兑换）</span>
              <ShoppingBag className="w-3.5 h-3.5 text-[#111318]" />
            </div>
            <div className="text-[22px] font-semibold text-[#111318] tabular-nums mt-1">
              {user.clarityPoints}
            </div>
          </button>

          <div className="rounded-[20px] bg-[#F6F7FB] p-3.5 text-left">
            <div className="text-[11px] text-[#646A78]">帮人省钱账本</div>
            <div className="text-[22px] font-semibold text-[#111318] tabular-nums mt-1">
              <span className="text-[14px] mr-0.5">¥</span>
              {user.helpedSavedAmount.toLocaleString()}
            </div>
          </div>

          <div className="rounded-[20px] bg-[#F6F7FB] px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-[12px] text-[#646A78]">累计下潜</span>
            <span className="text-[15px] font-semibold text-[#111318] tabular-nums">{user.totalDiveKm}km</span>
          </div>

          <button
            onClick={onOpenBombParty}
            className="rounded-[20px] bg-[#111318] text-white px-3.5 py-2.5 flex items-center justify-between active:scale-[0.98]"
          >
            <span className="text-[12px] font-medium">拔草炸弹房</span>
            <Sparkles className="w-3.5 h-3.5 text-[#F59E3F]" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-1.5 pt-1">
          {(
            [
              ['dives', `深海战绩卡 (${historyDives.length})`],
              ['wishes', `心愿与结案 (${myCards.length})`],
              ['buddies', `消费搭子 (${buddies.length})`],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setSubTab(k)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                subTab === k ? 'bg-[#111318] text-white' : 'bg-[#F4F5F8] text-[#646A78]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sub-Tab 1: Fixed-Height 2-Column Gallery (No vertical stretching!) */}
        {subTab === 'dives' && (
          <div className="grid grid-cols-2 gap-2.5 pb-2">
            {historyDives.map((item) => (
              <button
                key={item.id}
                onClick={() => setPreviewDive(item)}
                style={{ backgroundColor: item.surfaceColor }}
                className="h-[144px] rounded-[22px] p-4 flex flex-col justify-between text-left active:scale-[0.98] transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full bg-white text-[#111318] text-[11px] font-medium">
                    {item.dateLabel}
                  </span>
                  <span className="w-9 h-9 rounded-full border-[1.5px] border-[#111318] flex items-center justify-center text-[10px] font-semibold text-[#111318] tabular-nums">
                    {Math.round(item.percentileNum)}%
                  </span>
                </div>
                <div>
                  <div className="text-[20px] font-semibold text-[#111318] tabular-nums leading-tight">
                    {item.depthMeters.toLocaleString()}m
                  </div>
                  <div className="text-[12px] text-[#111318]/65 mt-0.5">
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
                style={{ backgroundColor: c.surfaceColor }}
                className="w-full rounded-[20px] p-4 flex items-center justify-between text-left active:scale-[0.99]"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-[14px] font-semibold text-[#111318] truncate">{c.title}</div>
                  <div className="text-[12px] text-[#111318]/65 mt-0.5 tabular-nums">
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
                className="rounded-[20px] bg-[#F6F7FB] p-3.5 flex items-center justify-between"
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
              <div key={item.id} className="rounded-[18px] bg-[#F6F7FB] p-3.5 flex items-center justify-between gap-2">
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
                className="w-full p-3.5 rounded-[16px] bg-[#F6F7FB] hover:bg-[#EBF0FC] flex items-center justify-between text-left"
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
