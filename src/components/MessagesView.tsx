import React, { useState } from 'react';
import {
  RefreshCw,
  ChevronLeft,
  ArrowUp,
  Plus,
  ShoppingBag,
  HelpCircle,
  Handshake,
  ShieldCheck,
  Sparkles,
  Check,
  ArrowLeftRight,
} from 'lucide-react';
import { ChatThread, FeedCard, RadarCandidate } from '../types';

interface MessagesViewProps {
  threads: ChatThread[];
  radar: RadarCandidate[];
  cards: FeedCard[];
  activeThreadId: string | null;
  onSelectThread: (id: string | null) => void;
  onGreetRadar: (cand: RadarCandidate) => void;
  onRotateRadar: () => void;
  onSendMessage: (threadId: string, text: string) => void;
  onSendProductCard: (threadId: string, title: string, price: number) => void;
  onSendQuizCard: (threadId: string) => void;
  onAnswerQuizCard: (threadId: string, msgId: string, choice: string) => void;
  onSendBuddyInvite: (threadId: string) => void;
  onToggleGroupStance: (cardId: string) => void;
  onJumpMemberToDm: (memberName: string, memberChar: string, memberBg: string, contextTitle: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  threads,
  radar,
  cards,
  activeThreadId,
  onSelectThread,
  onGreetRadar,
  onRotateRadar,
  onSendMessage,
  onSendProductCard,
  onSendQuizCard,
  onAnswerQuizCard,
  onSendBuddyInvite,
  onToggleGroupStance,
  onJumpMemberToDm,
}) => {
  const [tab, setTab] = useState<'all' | 'group' | 'dm' | 'emergency'>('all');
  const [inputText, setInputText] = useState('');
  const [showTools, setShowTools] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{ name: string; char: string; bg: string } | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  // Inside Chat Room — Airbnb-inspired centered dual-avatar header + crisp white bordered embedded cards + bottom status strip
  if (activeThread) {
    const linkedCard = activeThread.linkedCardId
      ? cards.find((c) => c.id === activeThread.linkedCardId)
      : undefined;
    const totalVotes = linkedCard ? linkedCard.buyVotes + linkedCard.skipVotes : 0;
    const buyPct = totalVotes > 0 && linkedCard ? Math.round((linkedCard.buyVotes / totalVotes) * 100) : 50;
    const skipPct = 100 - buyPct;

    const isGuardLocked =
      activeThread.kind === 'dm' &&
      !activeThread.isBuddy &&
      !activeThread.partnerReplied &&
      activeThread.unrepliedCount >= 3;

    const handleSend = () => {
      if (!inputText.trim() || isGuardLocked) return;
      onSendMessage(activeThread.id, inputText.trim());
      setInputText('');
      setShowTools(false);
      setShowProductPicker(false);
    };

    return (
      <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
        {/* Airbnb-style Centered Header */}
        <div className="px-4 pt-2.5 pb-3 border-b border-[#EAECEF] shrink-0 bg-white relative">
          <button
            onClick={() => onSelectThread(null)}
            aria-label="返回消息列表"
            className="absolute left-4 top-3 w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318] active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <div className="flex flex-col items-center text-center px-12">
            <div className="flex items-center -space-x-2 mb-1">
              <div
                style={{ backgroundColor: activeThread.avatarBg }}
                className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-semibold ring-2 ring-white ${
                  activeThread.avatarBg === '#111318' ? 'text-white' : 'text-[#111318]'
                }`}
              >
                {activeThread.avatarChar}
              </div>
              {activeThread.kind !== 'group' && (
                <div className="w-6 h-6 rounded-full bg-[#111318] text-white flex items-center justify-center text-[10px] font-semibold ring-2 ring-white self-end">
                  晚
                </div>
              )}
            </div>
            <div className="text-[14px] font-semibold text-[#111318] truncate max-w-full">
              {activeThread.title}
            </div>
            <div className="text-[11px] text-[#646A78] truncate max-w-full tabular-nums mt-0.5">
              {activeThread.kind === 'group' && linkedCard
                ? `实时审批 · 准 ${buyPct}% / 拆 ${skipPct}%`
                : activeThread.kind === 'emergency'
                ? `15分钟急诊中 · 剩 ${activeThread.emergencyMinutesLeft || 14} 分钟`
                : activeThread.isBuddy && activeThread.sharedSaved
                ? `长期消费搭子 · 共同省下 ¥${activeThread.sharedSaved.toLocaleString()}`
                : activeThread.relationTag}
            </div>
          </div>
        </div>

        {/* Sticky Group Stance Bar or Compact AI Context Strip */}
        <div className="px-4 pt-2.5 pb-1 shrink-0">
          {activeThread.kind === 'group' && linkedCard ? (
            <div className="rounded-[16px] bg-[#F7F8FA] border border-[#EAECEF] p-3 space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[#111318] tabular-nums truncate pr-2">
                  {linkedCard.title} · ¥{linkedCard.price?.toLocaleString()}
                </span>
                <button
                  onClick={() => onToggleGroupStance(linkedCard.id)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium active:scale-95"
                >
                  <span>{linkedCard.userVote === 'buy' ? '准' : '拆'}</span>
                  <ArrowLeftRight className="w-3 h-3" />
                </button>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E3E6EE] overflow-hidden">
                <div className="h-full bg-[#111318] transition-all duration-300" style={{ width: `${buyPct}%` }} />
              </div>
            </div>
          ) : (
            <div className="rounded-[14px] bg-[#F7F8FA] border border-[#EAECEF] px-3 py-2 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#111318] shrink-0" strokeWidth={2} />
              <p className="text-[11px] text-[#646A78] leading-[1.4] line-clamp-1">{activeThread.aiContext}</p>
            </div>
          )}
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-3.5">
          <div className="text-center text-[11px] font-medium text-[#9AA0AE]">今天</div>

          {activeThread.messages.map((msg) => {
            const isMe = msg.sender === 'me';
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-end gap-2 max-w-[84%] ${isMe ? 'flex-row-reverse' : ''}`}>
                  {!isMe && (
                    <button
                      onClick={() =>
                        activeThread.kind === 'group' &&
                        setSelectedMember({ name: msg.senderName, char: msg.senderChar, bg: msg.senderBg })
                      }
                      style={{ backgroundColor: msg.senderBg }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                        msg.senderBg === '#111318' ? 'text-white' : 'text-[#111318]'
                      }`}
                    >
                      {msg.senderChar}
                    </button>
                  )}

                  {msg.text && (
                    <div
                      className={`px-3.5 py-2.5 rounded-[18px] text-[14px] leading-[1.55] ${
                        isMe
                          ? 'bg-[#22252E] text-white rounded-br-[4px]'
                          : 'bg-[#F4F5F8] text-[#111318] rounded-bl-[4px]'
                      }`}
                    >
                      {!isMe && activeThread.kind === 'group' && (
                        <div className="text-[11px] font-semibold text-[#646A78] mb-0.5">{msg.senderName}</div>
                      )}
                      {msg.text}
                    </div>
                  )}

                  {/* Airbnb-style Crisp White Bordered Embedded Interactive Card */}
                  {msg.richCard && (
                    <div className="w-[264px] rounded-[20px] p-4 bg-white border border-[#E5E7EE] shadow-[0_6px_20px_rgba(17,19,24,0.05)] space-y-2.5 text-left">
                      {msg.richCard.kind === 'product_vote' && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#646A78]">求拔草商品卡</span>
                            {msg.richCard.price && (
                              <span className="text-[13px] font-semibold text-[#111318] tabular-nums">
                                ¥{msg.richCard.price}
                              </span>
                            )}
                          </div>
                          <div className="text-[15px] font-semibold text-[#111318]">{msg.richCard.title}</div>
                          {msg.richCard.partnerVote ? (
                            <div className="rounded-[14px] bg-[#F7F8FA] p-3 space-y-1.5 border border-[#EAECEF]">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                                {activeThread.title} 投出：{msg.richCard.partnerVote === 'buy' ? '准' : '拆'}
                              </span>
                              <p className="text-[12px] leading-[1.5] text-[#111318]/80">{msg.richCard.partnerReason}</p>
                            </div>
                          ) : (
                            <div className="text-[12px] text-[#646A78]">等待对方表态…</div>
                          )}
                        </>
                      )}

                      {msg.richCard.kind === 'mini_quiz' && (
                        <>
                          <div className="text-[11px] font-semibold text-[#646A78]">1v1 消费默契快测</div>
                          <div className="text-[14px] font-semibold text-[#111318] leading-snug">{msg.richCard.title}</div>
                          {msg.richCard.userChoice ? (
                            <div className="rounded-[14px] bg-[#F7F8FA] p-3 space-y-1.5 border border-[#EAECEF]">
                              <div className="text-[12px] text-[#111318]">你选：{msg.richCard.userChoice}</div>
                              <div className="text-[12px] text-[#646A78]">
                                {activeThread.title} 选：{msg.richCard.partnerChoice}
                              </div>
                              <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#111318] text-white text-[11px] font-semibold tabular-nums">
                                品味默契度 {msg.richCard.matchPct}%
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1.5 pt-1">
                              {msg.richCard.options?.map((opt) => (
                                <button
                                  key={opt}
                                  onClick={() => onAnswerQuizCard(activeThread.id, msg.id, opt)}
                                  className="w-full text-left px-3 py-2 rounded-[12px] bg-[#F7F8FA] hover:bg-[#111318] hover:text-white text-[12px] font-medium text-[#111318] transition-colors border border-[#EAECEF]"
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {msg.richCard.kind === 'buddy_invite' && (
                        <>
                          <div className="text-[11px] font-semibold text-[#646A78]">消费守门搭子</div>
                          <div className="text-[14px] font-semibold text-[#111318]">{msg.richCard.title}</div>
                          <div className="w-full py-2 px-3 rounded-[12px] bg-[#111318] text-white text-[12px] font-medium flex items-center justify-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#F59E3F]" strokeWidth={2.5} />
                            <span>已互认长期搭子</span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-[#9AA0AE] mt-1 px-1 tabular-nums">{msg.time}</span>
              </div>
            );
          })}
        </div>

        {/* Airbnb-style Bottom Status Strip (3-message guard) */}
        {activeThread.kind === 'dm' && !activeThread.isBuddy && !activeThread.partnerReplied && (
          <div className="px-4 py-1.5 bg-[#F7F8FA] border-t border-[#EAECEF] flex items-center justify-center gap-1.5 text-[11px] text-[#646A78] shrink-0">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">
              {isGuardLocked ? '等待对方回复后解锁' : `对方回复前限发 3 条 (${activeThread.unrepliedCount}/3)`}
            </span>
          </div>
        )}

        {/* Bottom Composer */}
        <div className="px-4 pt-2.5 pb-4 border-t border-[#EAECEF] bg-white shrink-0 space-y-2.5">
          {!isGuardLocked && activeThread.icebreakers.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pr-2">
              {activeThread.icebreakers.map((chip, idx) => (
                <button
                  key={chip}
                  onClick={() => onSendMessage(activeThread.id, chip)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-medium active:scale-95 transition-transform border ${
                    idx === 0
                      ? 'bg-[#111318] text-white border-[#111318]'
                      : 'bg-white text-[#111318] border-[#DCDFE6]'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {showProductPicker && !isGuardLocked && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { title: '网红胶囊咖啡机', price: 799 },
                { title: '折叠便携洗衣机', price: 499 },
                { title: '颈部热敷按摩仪', price: 399 },
              ].map((item) => (
                <button
                  key={item.title}
                  onClick={() => {
                    onSendProductCard(activeThread.id, item.title, item.price);
                    setShowProductPicker(false);
                    setShowTools(false);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-[12px] bg-[#F7F8FA] border border-[#EAECEF] text-[#111318] text-[12px] font-medium tabular-nums"
                >
                  {item.title} ¥{item.price}
                </button>
              ))}
            </div>
          )}

          {showTools && !isGuardLocked && activeThread.kind !== 'group' && (
            <div className="grid grid-cols-3 gap-2 pb-1">
              <button
                onClick={() => setShowProductPicker((v) => !v)}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-[14px] bg-[#F7F8FA] border border-[#EAECEF] text-[#111318] text-[11px] font-medium active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={2} />
                <span>甩商品</span>
              </button>
              <button
                onClick={() => {
                  onSendQuizCard(activeThread.id);
                  setShowTools(false);
                }}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-[14px] bg-[#F7F8FA] border border-[#EAECEF] text-[#111318] text-[11px] font-medium active:scale-95"
              >
                <HelpCircle className="w-4 h-4" strokeWidth={2} />
                <span>考一题</span>
              </button>
              <button
                onClick={() => {
                  if (!activeThread.isBuddy) {
                    onSendBuddyInvite(activeThread.id);
                    setShowTools(false);
                  }
                }}
                disabled={activeThread.isBuddy}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-[14px] bg-[#F7F8FA] border border-[#EAECEF] disabled:opacity-45 text-[#111318] text-[11px] font-medium active:scale-95"
              >
                <Handshake className="w-4 h-4" strokeWidth={2} />
                <span>{activeThread.isBuddy ? '已结伴' : '结搭子'}</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            {activeThread.kind !== 'group' && (
              <button
                onClick={() => setShowTools((v) => !v)}
                disabled={isGuardLocked}
                aria-label="展开消费互动卡"
                className="w-10 h-10 rounded-full border border-[#DCDFE6] bg-white disabled:opacity-40 text-[#111318] flex items-center justify-center shrink-0 active:scale-95"
              >
                <Plus className={`w-4 h-4 transition-transform ${showTools ? 'rotate-45' : ''}`} strokeWidth={2.2} />
              </button>
            )}
            <div className="flex-1 flex items-center h-10 pl-4 pr-1.5 rounded-full border border-[#DCDFE6] bg-white">
              <input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={isGuardLocked}
                placeholder={isGuardLocked ? '等待对方回复后解锁…' : '说点什么…'}
                className="flex-1 bg-transparent text-[13px] text-[#111318] placeholder:text-[#8E94A4] focus:outline-none disabled:opacity-60"
              />
              <button
                onClick={handleSend}
                disabled={isGuardLocked || !inputText.trim()}
                aria-label="发送消息"
                className="w-7 h-7 rounded-full bg-[#111318] disabled:bg-[#E5E7EE] text-white flex items-center justify-center shrink-0 active:scale-95"
              >
                <ArrowUp className="w-4 h-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>

        {/* Group Member Quick 1v1 Popover */}
        {selectedMember && (
          <div
            onClick={() => setSelectedMember(null)}
            className="absolute inset-0 z-50 bg-[#111318]/35 backdrop-blur-xs flex items-center justify-center p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-[24px] p-5 space-y-3 shadow-xl text-center"
            >
              <div
                style={{ backgroundColor: selectedMember.bg }}
                className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center text-[16px] font-semibold ${
                  selectedMember.bg === '#111318' ? 'text-white' : 'text-[#111318]'
                }`}
              >
                {selectedMember.char}
              </div>
              <div>
                <div className="text-[16px] font-semibold text-[#111318]">{selectedMember.name}</div>
                <div className="text-[12px] text-[#646A78] mt-0.5">与你历史审批立场一致率 88%</div>
              </div>
              <button
                onClick={() => {
                  onJumpMemberToDm(selectedMember.name, selectedMember.char, selectedMember.bg, activeThread.title);
                  setSelectedMember(null);
                }}
                className="w-full h-11 rounded-full bg-[#111318] text-white text-[13px] font-medium"
              >
                找 TA 1v1 单聊
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Messages Hub View — Ultra-Clean Single-Row Avatar Bubble Radar + Spacious Thread List
  const filteredThreads = threads.filter((t) => (tab === 'all' ? true : t.kind === tab));

  const getMatchPctLabel = (matchLabel: string, idx: number) => {
    const m = matchLabel.match(/\d+%/);
    if (m) return m[0];
    return idx === 1 ? '94%' : idx === 2 ? '91%' : '89%';
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F5F5F7] overflow-y-auto no-scrollbar pb-[96px]">
      <div className="px-5 pt-4 pb-2 flex items-center justify-between">
        <h1 className="font-display text-[24px] font-black tracking-[-0.025em] text-[#0D0E12]">消息</h1>
        <button
          onClick={onRotateRadar}
          className="lumo-glass-pill px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D0E12] active:scale-95"
        >
          <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
          <span>换一批</span>
        </button>
      </div>

      {/* Compressed Single-Row Horizontal Avatar Bubble Strip (Frees >40% vertical space!) */}
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1">
          {radar.map((cand, idx) => (
            <button
              key={cand.id}
              onClick={() => onGreetRadar(cand)}
              className="shrink-0 flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <div className="relative">
                <div
                  style={{ backgroundColor: cand.bg }}
                  className={`w-14 h-14 rounded-full flex items-center justify-center font-display text-[17px] font-extrabold shadow-[0_8px_20px_rgba(17,19,24,0.08)] ring-2 ring-white ${
                    cand.bg === '#111318' ? 'text-white' : 'text-[#0D0E12]'
                  }`}
                >
                  {cand.char}
                </div>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0D0E12] text-white font-display text-[10px] font-bold tabular-nums ring-2 ring-[#F5F5F7]">
                  {getMatchPctLabel(cand.matchLabel, idx)}
                </span>
              </div>
              <span className="text-[12px] font-semibold text-[#0D0E12] mt-1 max-w-[60px] truncate">
                {cand.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Clean White Full-Width Sheet for Filter Tabs & Thread List (ZERO box-in-box!) */}
      <div className="flex-1 bg-white rounded-t-[30px] px-5 pt-5 pb-6 shadow-[0_-8px_28px_rgba(17,19,24,0.03)]">
        {/* Filter Tabs */}
        <div className="pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              ['all', `全部 ${threads.length}`],
              ['group', '审批群'],
              ['dm', '单聊'],
              ['emergency', '急诊'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full font-display text-[12px] font-semibold transition-colors tabular-nums ${
                tab === k ? 'bg-[#0D0E12] text-white' : 'bg-[#F5F5F7] text-[#646A78]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Airy Thread List */}
        <div className="divide-y divide-[#F2F3F7]">
          {filteredThreads.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-[#8E94A4]">暂无会话</div>
          ) : (
            filteredThreads.map((t) => (
              <button
                key={t.id}
                onClick={() => onSelectThread(t.id)}
                className="w-full py-4 flex items-center gap-3.5 text-left active:opacity-75"
              >
                <div className="relative shrink-0">
                  <div
                    style={{ backgroundColor: t.avatarBg }}
                    className={`w-12 h-12 flex items-center justify-center font-display text-[15px] font-bold ${
                      t.kind === 'group' ? 'rounded-[16px]' : 'rounded-full'
                    } ${t.avatarBg === '#111318' ? 'text-white' : 'text-[#0D0E12]'}`}
                  >
                    {t.avatarChar}
                  </div>
                  {t.unread > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E35B87] text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
                      {t.unread}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[15px] font-bold text-[#0D0E12] truncate">{t.title}</span>
                    <span className="text-[11px] text-[#9AA0AE] shrink-0">{t.lastTime}</span>
                  </div>
                  <div className="text-[13px] text-[#646A78] truncate mt-1">{t.subtitle}</div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
