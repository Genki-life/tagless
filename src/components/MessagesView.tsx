import React, { useState } from 'react';
import {
  RefreshCw,
  ArrowLeft,
  Send,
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

  // Inside a chat room (Approval Group or 1v1 DM / Emergency) — Full height, bottom nav hidden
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
        {/* Top Header */}
        <div className="px-4 py-3 border-b border-black/6 flex items-center justify-between gap-2 shrink-0 bg-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => onSelectThread(null)}
              aria-label="返回消息列表"
              className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318] shrink-0 active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[15px] font-semibold text-[#111318] truncate">{activeThread.title}</h2>
                {activeThread.isBuddy && (
                  <span className="px-2 py-0.5 rounded-full bg-[#EBF0FC] text-[#111318] text-[10px] font-semibold shrink-0">
                    消费搭子
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#646A78] truncate tabular-nums">
                {activeThread.kind === 'group' && linkedCard
                  ? `实时审批 · ${buyPct}% 支持买 / ${skipPct}% 劝退`
                  : activeThread.kind === 'emergency'
                  ? `15分钟买手急诊中 · 剩 ${activeThread.emergencyMinutesLeft || 14} 分钟`
                  : activeThread.isBuddy && activeThread.sharedSaved
                  ? `共同省下 ¥${activeThread.sharedSaved.toLocaleString()}`
                  : activeThread.relationTag}
              </div>
            </div>
          </div>
          <div
            style={{ backgroundColor: activeThread.avatarBg }}
            className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0 ${
              activeThread.avatarBg === '#111318' ? 'text-white' : 'text-[#111318]'
            }`}
          >
            {activeThread.avatarChar}
          </div>
        </div>

        {/* Sticky Context Banner */}
        <div className="px-4 pt-3 pb-1 shrink-0">
          {activeThread.kind === 'group' && linkedCard ? (
            <div className="rounded-[18px] bg-[#F6F7FB] p-3 space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[#111318] tabular-nums">
                  {linkedCard.title} · ¥{linkedCard.price?.toLocaleString()}
                </span>
                <button
                  onClick={() => onToggleGroupStance(linkedCard.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium active:scale-95"
                >
                  <span>我的立场：{linkedCard.userVote === 'buy' ? '支持买' : '劝退'}</span>
                  <ArrowLeftRight className="w-3 h-3" />
                </button>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E3E6EE] overflow-hidden">
                <div className="h-full bg-[#111318] transition-all duration-300" style={{ width: `${buyPct}%` }} />
              </div>
            </div>
          ) : (
            <div className="rounded-[18px] bg-[#EBF0FC] px-3.5 py-2.5 flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#111318]" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#111318]">AI 同频上下文</div>
                <p className="text-[12px] text-[#111318]/75 leading-[1.35] line-clamp-2">{activeThread.aiContext}</p>
              </div>
            </div>
          )}

          {/* 3-Message Anti-Spam Guard Notice */}
          {activeThread.kind === 'dm' && !activeThread.isBuddy && !activeThread.partnerReplied && (
            <div className="mt-2 px-3 py-1.5 rounded-full bg-[#F4F5F8] flex items-center justify-center gap-1.5 text-[11px] text-[#646A78]">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="tabular-nums">
                {isGuardLocked
                  ? '已达 3 条破冰上限，等待对方回复后解锁继续发送'
                  : `轻匿名防骚扰：对方回复前可发 3 条破冰消息（已用 ${activeThread.unrepliedCount}/3）`}
              </span>
            </div>
          )}
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-3">
          {activeThread.messages.map((msg) => {
            const isMe = msg.sender === 'me';
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-end gap-2 max-w-[82%] ${isMe ? 'flex-row-reverse' : ''}`}>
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
                      className={`px-3.5 py-2.5 rounded-[20px] text-[14px] leading-[1.55] ${
                        isMe
                          ? 'bg-[#111318] text-white rounded-br-[6px]'
                          : 'bg-[#F4F5F8] text-[#111318] rounded-bl-[6px]'
                      }`}
                    >
                      {!isMe && activeThread.kind === 'group' && (
                        <div className="text-[11px] font-semibold text-[#646A78] mb-0.5">{msg.senderName}</div>
                      )}
                      {msg.text}
                    </div>
                  )}

                  {msg.richCard && (
                    <div className="w-[248px] rounded-[20px] p-3.5 bg-[#F2EEFA] border border-black/5 space-y-2 text-left">
                      {msg.richCard.kind === 'product_vote' && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-[#111318]/65">求拔草商品卡</span>
                            {msg.richCard.price && (
                              <span className="text-[12px] font-semibold text-[#111318] tabular-nums">
                                ¥{msg.richCard.price}
                              </span>
                            )}
                          </div>
                          <div className="text-[14px] font-semibold text-[#111318]">{msg.richCard.title}</div>
                          {msg.richCard.partnerVote ? (
                            <div className="rounded-[14px] bg-white p-2.5 space-y-1">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                                {activeThread.title} 投出：{msg.richCard.partnerVote === 'buy' ? '支持买' : '劝退'}
                              </span>
                              <p className="text-[12px] leading-[1.45] text-[#111318]/80">{msg.richCard.partnerReason}</p>
                            </div>
                          ) : (
                            <div className="text-[12px] text-[#646A78]">等待对方表态…</div>
                          )}
                        </>
                      )}

                      {msg.richCard.kind === 'mini_quiz' && (
                        <>
                          <div className="text-[11px] font-semibold text-[#111318]/65">1v1 消费默契快测</div>
                          <div className="text-[13px] font-semibold text-[#111318] leading-snug">{msg.richCard.title}</div>
                          {msg.richCard.userChoice ? (
                            <div className="rounded-[14px] bg-white p-2.5 space-y-1.5">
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
                                  className="w-full text-left px-3 py-2 rounded-[12px] bg-white hover:bg-[#111318] hover:text-white text-[12px] font-medium text-[#111318] transition-colors"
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
                          <div className="text-[11px] font-semibold text-[#111318]/65">消费守门搭子邀请</div>
                          <div className="text-[13px] font-semibold text-[#111318]">{msg.richCard.title}</div>
                          <div className="rounded-[14px] bg-white px-3 py-2 text-[12px] font-medium text-[#111318] flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#F59E3F]" strokeWidth={2.5} />
                            <span>已互认长期搭子 · 共同省钱账本已开启</span>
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

        {/* Bottom Composer */}
        <div className="px-4 pt-2 pb-4 border-t border-black/6 bg-white shrink-0 space-y-2.5">
          {/* Icebreaker Chips */}
          {!isGuardLocked && activeThread.icebreakers.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pr-2">
              {activeThread.icebreakers.map((chip, idx) => (
                <button
                  key={chip}
                  onClick={() => onSendMessage(activeThread.id, chip)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-medium active:scale-95 transition-transform ${
                    idx === 0 ? 'bg-[#111318] text-white' : 'bg-[#F4F5F8] text-[#111318]'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Product Quick Picker */}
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
                  className="shrink-0 px-3 py-1.5 rounded-[14px] bg-[#F2EEFA] text-[#111318] text-[12px] font-medium tabular-nums"
                >
                  {item.title} ¥{item.price}
                </button>
              ))}
            </div>
          )}

          {/* + Rich Card Toolbar */}
          {showTools && !isGuardLocked && activeThread.kind !== 'group' && (
            <div className="grid grid-cols-3 gap-2 pb-1">
              <button
                onClick={() => setShowProductPicker((v) => !v)}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-[16px] bg-[#F6F7FB] text-[#111318] text-[11px] font-medium active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={2} />
                <span>甩商品求拔草</span>
              </button>
              <button
                onClick={() => {
                  onSendQuizCard(activeThread.id);
                  setShowTools(false);
                }}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-[16px] bg-[#F6F7FB] text-[#111318] text-[11px] font-medium active:scale-95"
              >
                <HelpCircle className="w-4 h-4" strokeWidth={2} />
                <span>甩深潜题考 TA</span>
              </button>
              <button
                onClick={() => {
                  if (!activeThread.isBuddy) {
                    onSendBuddyInvite(activeThread.id);
                    setShowTools(false);
                  }
                }}
                disabled={activeThread.isBuddy}
                className="flex flex-col items-center gap-1 py-2.5 px-2 rounded-[16px] bg-[#F6F7FB] disabled:opacity-45 text-[#111318] text-[11px] font-medium active:scale-95"
              >
                <Handshake className="w-4 h-4" strokeWidth={2} />
                <span>{activeThread.isBuddy ? '已结伴' : '结为守门搭子'}</span>
              </button>
            </div>
          )}

          {/* Input Row */}
          <div className="flex items-center gap-2">
            {activeThread.kind !== 'group' && (
              <button
                onClick={() => setShowTools((v) => !v)}
                disabled={isGuardLocked}
                aria-label="展开消费互动卡"
                className="w-10 h-10 rounded-full bg-[#111318] disabled:bg-[#111318]/25 text-white flex items-center justify-center shrink-0 active:scale-95"
              >
                <Plus className={`w-4 h-4 transition-transform ${showTools ? 'rotate-45' : ''}`} strokeWidth={2.2} />
              </button>
            )}
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isGuardLocked}
              placeholder={isGuardLocked ? '等待对方回复后解锁…' : '聊两句…'}
              className="flex-1 h-10 px-4 rounded-full bg-[#F4F5F8] text-[13px] text-[#111318] placeholder:text-[#8E94A4] focus:outline-none disabled:opacity-60"
            />
            <button
              onClick={handleSend}
              disabled={isGuardLocked || !inputText.trim()}
              aria-label="发送消息"
              className="w-10 h-10 rounded-full bg-[#111318] disabled:bg-[#111318]/25 text-white flex items-center justify-center shrink-0 active:scale-95"
            >
              <Send className="w-4 h-4" strokeWidth={2} />
            </button>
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

  // Messages Hub View
  const filteredThreads = threads.filter((t) => (tab === 'all' ? true : t.kind === tab));

  return (
    <div className="flex-1 flex flex-col bg-white overflow-y-auto no-scrollbar pb-[96px]">
      <div className="px-5 pt-3 pb-2">
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#111318]">消息</h1>
        <p className="text-[12px] text-[#646A78] mt-0.5">实时消费审批群 · 同频 1v1 消费搭子</p>
      </div>

      {/* Top Sticky Buddy Radar */}
      <div className="px-5 pt-2 pb-3">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13px] font-semibold text-[#111318]">今日同频搭子雷达</span>
          <button
            onClick={onRotateRadar}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#646A78] hover:text-[#111318]"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
            <span>换一批</span>
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {radar.slice(0, 3).map((cand) => (
            <div
              key={cand.id}
              style={{ backgroundColor: cand.surfaceColor }}
              className="w-[200px] shrink-0 rounded-[22px] p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between">
                <div
                  style={{ backgroundColor: cand.bg }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-semibold ${
                    cand.bg === '#111318' ? 'text-white' : 'text-[#111318]'
                  }`}
                >
                  {cand.char}
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#111318] text-[10px] font-semibold">
                  {cand.matchLabel}
                </span>
              </div>
              <div>
                <div className="text-[14px] font-semibold text-[#111318]">{cand.name}</div>
                <div className="text-[11px] text-[#111318]/70 mt-0.5 line-clamp-2 leading-[1.4]">{cand.reason}</div>
              </div>
              <button
                onClick={() => onGreetRadar(cand)}
                className="w-full py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium active:scale-95 transition-transform"
              >
                打个招呼
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-5 pb-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(
          [
            ['all', `全部 (${threads.length})`],
            ['group', '审批群'],
            ['dm', '同频 1v1'],
            ['emergency', '买手急诊'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
              tab === k ? 'bg-[#111318] text-white' : 'bg-[#F4F5F8] text-[#646A78]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Thread List */}
      <div className="px-5 space-y-2">
        {filteredThreads.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-[#646A78]">暂无该分类会话</div>
        ) : (
          filteredThreads.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelectThread(t.id)}
              className="w-full p-3 rounded-[20px] hover:bg-[#F6F7FB] transition-colors flex items-center gap-3 text-left"
            >
              {/* Group mini-poster vs DM resonance ring avatar */}
              <div className="relative shrink-0">
                <div
                  style={{ backgroundColor: t.avatarBg }}
                  className={`w-12 h-12 flex items-center justify-center text-[15px] font-semibold ${
                    t.kind === 'group'
                      ? 'rounded-[16px] border border-black/6'
                      : 'rounded-full ring-2 ring-[#98B5FF] ring-offset-2'
                  } ${t.avatarBg === '#111318' ? 'text-white' : 'text-[#111318]'}`}
                >
                  {t.avatarChar}
                </div>
                {t.unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F59E3F] text-[#111318] text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {t.unread}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[#111318] truncate">{t.title}</span>
                  <span className="text-[11px] text-[#9AA0AE] shrink-0">{t.lastTime}</span>
                </div>
                <div className="text-[12px] text-[#646A78] truncate mt-0.5">{t.subtitle}</div>
                <div className="mt-1 inline-block px-2 py-0.5 rounded-full bg-[#F4F5F8] text-[10px] font-medium text-[#111318]/75">
                  {t.relationTag}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
