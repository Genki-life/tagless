import React, { useState } from 'react';
import {
  X,
  MessageSquarePlus,
  Users,
  Stethoscope,
  ThumbsUp,
  Award,
  Flag,
  MessageCircle,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { CommentItem, FeedCard } from '../types';
import { StickerArt } from './StickerArt';

interface DetailModalProps {
  card: FeedCard;
  onClose: () => void;
  onOpenGroup: (groupId?: string) => void;
  onCallEmergency: (card: FeedCard) => void;
  onAddComment: (
    cardId: string,
    payload: { stance: 'buy' | 'skip' | 'dupe'; content: string; dupeName?: string; dupePrice?: number }
  ) => void;
  onAddAuthorUpdate: (cardId: string, text: string) => void;
  onSettleCard: (cardId: string, outcome: 'saved' | 'bought_happy' | 'regret') => void;
  onLikeComment: (cardId: string, commentId: string) => void;
  onAwardGodAdvice: (cardId: string, commentId: string) => void;
  onMarkCliche: (cardId: string, commentId: string) => void;
  onChatWithAuthor: (comment: CommentItem, cardTitle: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  card,
  onClose,
  onOpenGroup,
  onCallEmergency,
  onAddComment,
  onAddAuthorUpdate,
  onSettleCard,
  onLikeComment,
  onAwardGodAdvice,
  onMarkCliche,
  onChatWithAuthor,
}) => {
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [stance, setStance] = useState<'buy' | 'skip' | 'dupe'>('skip');
  const [commentText, setCommentText] = useState('');
  const [dupeName, setDupeName] = useState('');
  const [dupePrice, setDupePrice] = useState('');

  const [showUpdateInput, setShowUpdateInput] = useState(false);
  const [updateText, setUpdateText] = useState('');
  const [showSettleSheet, setShowSettleSheet] = useState(false);

  const totalVotes = card.buyVotes + card.skipVotes;
  const buyPct = totalVotes > 0 ? Math.round((card.buyVotes / totalVotes) * 100) : 50;
  const skipPct = 100 - buyPct;

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    onAddComment(card.id, {
      stance,
      content: commentText.trim(),
      dupeName: stance === 'dupe' ? dupeName.trim() || undefined : undefined,
      dupePrice: stance === 'dupe' && dupePrice ? Number(dupePrice) : undefined,
    });
    setCommentText('');
    setDupeName('');
    setDupePrice('');
    setShowCommentForm(false);
  };

  const handleAddUpdate = () => {
    if (!updateText.trim()) return;
    onAddAuthorUpdate(card.id, updateText.trim());
    setUpdateText('');
    setShowUpdateInput(false);
  };

  return (
    <div className="absolute inset-0 z-40 bg-white flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto no-scrollbar pb-8">
        {/* Top Hero Surface */}
        <div
          style={{ backgroundColor: card.surfaceColor }}
          className="relative pt-4 pb-6 px-5 rounded-b-[32px]"
        >
          {/* Top-left standalone glass close button per v3.0 */}
          <button
            onClick={onClose}
            aria-label="关闭详情页"
            className="w-10 h-10 rounded-full bg-white/85 backdrop-blur-md flex items-center justify-center text-[#111318] shadow-xs active:scale-95 transition-transform"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>

          <div className="flex flex-col items-center mt-1 mb-3">
            <StickerArt card={card} compact />
          </div>

          <div className="text-left">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#111318]/65 tabular-nums">
              {card.price && <span>¥{card.price.toLocaleString()}</span>}
              <span>·</span>
              <span>{card.category}</span>
              {card.timeLeft && (
                <>
                  <span>·</span>
                  <span>{card.timeLeft}</span>
                </>
              )}
            </div>
            <h1 className="text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#111318] mt-1">
              {card.title}
            </h1>
          </div>
        </div>

        {/* Body Content */}
        <div className="px-5 pt-4 space-y-4">
          {/* Dual Main Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => setShowCommentForm((v) => !v)}
              className="h-11 rounded-full bg-[#111318] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <MessageSquarePlus className="w-4 h-4" strokeWidth={2} />
              <span>留句审判理由</span>
            </button>
            <button
              onClick={() => onOpenGroup(card.groupId)}
              className="h-11 rounded-full bg-[#F4F5F8] text-[#111318] text-[13px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <Users className="w-4 h-4" strokeWidth={2} />
              <span>进审批群 ({Math.max(12, totalVotes)}人)</span>
            </button>
          </div>

          {/* >= ¥500 1v1 Buyer Emergency Banner */}
          {card.price && card.price >= 500 && (
            <div className="rounded-[20px] bg-[#FCEFE4] p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0">
                  <Stethoscope className="w-4 h-4 text-[#111318]" strokeWidth={2} />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#111318]">金额较大拿不准？</div>
                  <div className="text-[11px] text-[#111318]/70 truncate">
                    消耗 20 清醒值呼叫「{card.category}鉴宝师」1v1 急诊
                  </div>
                </div>
              </div>
              <button
                onClick={() => onCallEmergency(card)}
                className="shrink-0 px-3.5 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium active:scale-95"
              >
                呼叫
              </button>
            </div>
          )}

          {/* Inline Comment Composer */}
          {showCommentForm && (
            <div className="rounded-[22px] bg-[#F6F7FB] p-4 space-y-3 border border-black/6">
              <div className="flex items-center gap-2">
                {(['skip', 'buy', 'dupe'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStance(s)}
                    className={`px-3 py-1 rounded-full text-[12px] font-medium ${
                      stance === s ? 'bg-[#111318] text-white' : 'bg-white text-[#646A78]'
                    }`}
                  >
                    {s === 'buy' ? '支持买' : s === 'skip' ? '劝退' : '推平替'}
                  </button>
                ))}
              </div>
              {stance === 'dupe' && (
                <div className="grid grid-cols-3 gap-2">
                  <input
                    value={dupeName}
                    onChange={(e) => setDupeName(e.target.value)}
                    placeholder="平替商品名称"
                    className="col-span-2 h-9 px-3 rounded-[12px] bg-white text-[12px] focus:outline-none"
                  />
                  <input
                    type="number"
                    value={dupePrice}
                    onChange={(e) => setDupePrice(e.target.value)}
                    placeholder="参考价 ¥"
                    className="h-9 px-3 rounded-[12px] bg-white text-[12px] focus:outline-none"
                  />
                </div>
              )}
              <textarea
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="说说你的真实体验或防踩坑理由（+15 清醒值）..."
                className="w-full p-3 rounded-[14px] bg-white text-[13px] leading-[1.5] focus:outline-none resize-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCommentForm(false)}
                  className="px-3.5 py-1.5 rounded-full text-[12px] text-[#646A78]"
                >
                  取消
                </button>
                <button
                  onClick={handlePostComment}
                  className="px-4 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium"
                >
                  发布理由
                </button>
              </div>
            </div>
          )}

          {/* Initiator Story + Author Updates + Settlement */}
          <div className="rounded-[22px] bg-[#F6F7FB] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  style={{ backgroundColor: card.authorBg }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                    card.authorBg === '#111318' ? 'text-white' : 'text-[#111318]'
                  }`}
                >
                  {card.authorChar}
                </div>
                <span className="text-[13px] font-semibold text-[#111318]">由 @{card.author} 发起</span>
              </div>
              <button
                onClick={() => setShowUpdateInput((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#646A78] hover:text-[#111318]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>作者补充</span>
              </button>
            </div>

            <p className="text-[14px] leading-[1.6] text-[#111318]/85">{card.story}</p>

            {/* Author Updates Timeline */}
            {card.authorUpdates.length > 0 && (
              <div className="pt-2 border-t border-black/6 space-y-2">
                {card.authorUpdates.map((u) => (
                  <div key={u.id} className="bg-white rounded-[14px] p-3 text-[13px] leading-[1.5]">
                    <div className="text-[11px] font-medium text-[#646A78] mb-0.5">作者补充 · {u.time}</div>
                    <div className="text-[#111318]">{u.text}</div>
                  </div>
                ))}
              </div>
            )}

            {showUpdateInput && (
              <div className="flex gap-2 pt-1">
                <input
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  placeholder="补充最新行情或顾虑..."
                  className="flex-1 h-9 px-3 rounded-full bg-white text-[12px] focus:outline-none"
                />
                <button
                  onClick={handleAddUpdate}
                  className="px-3.5 h-9 rounded-full bg-[#111318] text-white text-[12px] font-medium"
                >
                  添加
                </button>
              </div>
            )}

            {/* Post-Decision Settlement Receipt */}
            <div className="pt-2 border-t border-black/6 flex items-center justify-between">
              {card.settlement ? (
                <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#111318]">
                  <CheckCircle2 className="w-4 h-4 text-[#F59E3F]" />
                  <span>
                    已结案：{card.settlement.label}（{card.settlement.date}）
                  </span>
                </div>
              ) : (
                <>
                  <span className="text-[12px] text-[#646A78]">买没买？给判官一个结案回执</span>
                  <button
                    onClick={() => setShowSettleSheet((v) => !v)}
                    className="px-3 py-1 rounded-full bg-white border border-black/10 text-[12px] font-medium text-[#111318]"
                  >
                    填写结案回执
                  </button>
                </>
              )}
            </div>

            {showSettleSheet && !card.settlement && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'saved');
                    setShowSettleSheet(false);
                  }}
                  className="py-2 px-2 rounded-[14px] bg-[#111318] text-white text-[11px] font-medium"
                >
                  已听劝省下
                </button>
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'bought_happy');
                    setShowSettleSheet(false);
                  }}
                  className="py-2 px-2 rounded-[14px] bg-white text-[#111318] text-[11px] font-medium border border-black/10"
                >
                  已拔草真香
                </button>
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'regret');
                    setShowSettleSheet(false);
                  }}
                  className="py-2 px-2 rounded-[14px] bg-white text-[#111318] text-[11px] font-medium border border-black/10"
                >
                  踩坑预警
                </button>
              </div>
            )}
          </div>

          {/* Consensus & AI Insights (Live synced ratios!) */}
          {totalVotes > 0 && (
            <div className="rounded-[22px] bg-[#EBF0FC] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#111318]">判官共识与 AI 洞察</span>
                <span className="text-[12px] font-medium text-[#111318]/65 tabular-nums">{totalVotes} 人已表态</span>
              </div>
              <div className="flex justify-between text-[12px] font-semibold tabular-nums">
                <span>支持买 {buyPct}%</span>
                <span>劝退 {skipPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white overflow-hidden">
                <div className="h-full bg-[#111318] transition-all duration-500" style={{ width: `${buyPct}%` }} />
              </div>
              <div className="text-[13px] leading-[1.55] text-[#111318]/80 space-y-1 pt-1">
                <p>
                  <strong className="font-semibold text-[#111318]">支持派：</strong>
                  {card.aiSummaryBuy}
                </p>
                <p>
                  <strong className="font-semibold text-[#111318]">劝退派：</strong>
                  {card.aiSummarySkip}
                </p>
              </div>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-3 pt-1">
            <div className="text-[14px] font-semibold text-[#111318]">判官理由 ({card.comments.length})</div>
            {card.comments.map((cm) => (
              <div
                key={cm.id}
                className={`rounded-[20px] p-4 space-y-2.5 transition-all ${
                  cm.isGodAdvice
                    ? 'bg-[#FCEFE4] ring-1.5 ring-[#F59E3F]'
                    : 'bg-[#F6F7FB]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      style={{ backgroundColor: cm.avatarBg }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-semibold shrink-0 ${
                        cm.avatarBg === '#111318' ? 'text-white' : 'text-[#111318]'
                      }`}
                    >
                      {cm.avatarChar}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-semibold text-[#111318]">{cm.author}</span>
                        <span className="px-2 py-0.5 rounded-full bg-white text-[10px] font-semibold text-[#111318]">
                          {cm.stance === 'buy' ? '支持买' : cm.stance === 'skip' ? '劝退' : '推平替'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#646A78] truncate">{cm.badge}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => onChatWithAuthor(cm, card.title)}
                    className="shrink-0 px-2.5 py-1.5 rounded-full bg-[#111318] text-white text-[11px] font-medium inline-flex items-center gap-1 active:scale-95"
                  >
                    <MessageCircle className="w-3 h-3" strokeWidth={2} />
                    <span>找 TA 聊聊</span>
                  </button>
                </div>

                {cm.isGodAdvice && (
                  <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111318] text-white text-[11px] font-semibold">
                    <Award className="w-3 h-3 text-[#F59E3F]" />
                    <span>千里挑一神建议</span>
                  </div>
                )}

                <p className="text-[14px] leading-[1.55] text-[#111318]">{cm.content}</p>

                {cm.dupeName && (
                  <div className="rounded-[14px] bg-white px-3 py-2 flex items-center justify-between text-[12px]">
                    <span className="font-medium text-[#111318]">平替推荐：{cm.dupeName}</span>
                    {cm.dupePrice && (
                      <span className="font-semibold text-[#111318] tabular-nums">¥{cm.dupePrice}</span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 text-[11px] text-[#646A78]">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onLikeComment(card.id, cm.id)}
                      className={`inline-flex items-center gap-1 font-medium ${
                        cm.liked ? 'text-[#111318]' : 'text-[#646A78]'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" strokeWidth={2} />
                      <span className="tabular-nums">{cm.likes}</span>
                    </button>
                    <button
                      onClick={() => onAwardGodAdvice(card.id, cm.id)}
                      className={`inline-flex items-center gap-1 font-medium ${
                        cm.isGodAdvice ? 'text-[#111318]' : 'text-[#646A78]'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>{cm.isGodAdvice ? '已授神建议' : '设为神建议'}</span>
                    </button>
                    <button
                      onClick={() => onMarkCliche(card.id, cm.id)}
                      className={`inline-flex items-center gap-1 font-medium ${
                        cm.markedCliche ? 'text-[#F59E3F]' : 'text-[#646A78]'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" strokeWidth={2} />
                      <span className="tabular-nums">凑数话术{cm.clicheCount > 0 ? ` ${cm.clicheCount}` : ''}</span>
                    </button>
                  </div>
                  <span>{cm.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
