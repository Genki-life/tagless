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
  BadgeCheck,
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
  const [commentFilter, setCommentFilter] = useState<'all' | 'buy' | 'skip' | 'dupe'>('all');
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

  const filteredComments = card.comments.filter((c) =>
    commentFilter === 'all' ? true : c.stance === commentFilter
  );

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
    <div className="absolute inset-0 z-40 bg-[#111318]/65 backdrop-blur-xs flex flex-col justify-end overflow-hidden">
      {/* Top 20% dimmed visual preview */}
      <div
        onClick={onClose}
        className="h-[20%] w-full flex items-center justify-center relative cursor-pointer pt-5"
      >
        <div className="scale-[0.68] opacity-95 pointer-events-none">
          <StickerArt card={card} compact />
        </div>
      </div>

      {/* Bottom 80% Sheet */}
      <div className="h-[80%] w-full bg-white rounded-t-[28px] flex flex-col overflow-hidden shadow-[0_-16px_48px_rgba(0,0,0,0.28)] relative">
        <div className="px-5 pt-2.5 pb-3 border-b border-[#F0F1F5] shrink-0">
          <div className="w-9 h-1 rounded-full bg-[#DCDFE6] mx-auto mb-2.5" />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[16px] font-semibold text-[#111318] truncate">{card.title}</div>
              <div className="text-[11px] text-[#646A78] tabular-nums mt-0.5">
                {card.price ? `¥${card.price.toLocaleString()} · ` : ''}
                {card.comments.length} 条理由
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="关闭"
              className="w-8 h-8 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318] shrink-0 active:scale-95"
            >
              <X className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-3.5 pb-24 space-y-3.5">
          {/* Compact 1-line Emergency Strip */}
          {card.price && card.price >= 500 && (
            <div className="rounded-[16px] bg-[#FCEFE4] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Stethoscope className="w-4 h-4 text-[#111318] shrink-0" strokeWidth={2} />
                <span className="text-[12px] font-semibold text-[#111318] truncate">
                  1v1 买手急诊 · 20 清醒值
                </span>
              </div>
              <button
                onClick={() => onCallEmergency(card)}
                className="shrink-0 px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium"
              >
                呼叫
              </button>
            </div>
          )}

          {/* Compact Consensus Spectrum */}
          {totalVotes > 0 && (
            <div className="rounded-[16px] border border-[#EAECEF] p-3.5 space-y-2 bg-white">
              <div className="relative h-1.5 w-full rounded-full bg-[#EAECEF]">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#111318] ring-4 ring-white transition-all duration-500"
                  style={{ left: `${buyPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-semibold text-[#646A78] tabular-nums">
                <span>劝退 {skipPct}%</span>
                <span>支持 {buyPct}%</span>
              </div>
            </div>
          )}

          {/* Story + Author Update + Settlement */}
          <div className="rounded-[16px] bg-[#F7F8FA] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#111318]">@{card.author}</span>
              <button
                onClick={() => setShowUpdateInput((v) => !v)}
                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#646A78]"
              >
                <Plus className="w-3 h-3" />
                <span>补充</span>
              </button>
            </div>

            <p className="text-[13px] leading-[1.55] text-[#111318]/85">{card.story}</p>

            {card.authorUpdates.length > 0 && (
              <div className="pt-2 border-t border-black/6 space-y-1.5">
                {card.authorUpdates.map((u) => (
                  <div key={u.id} className="bg-white rounded-[12px] px-3 py-2 text-[12px] text-[#111318]">
                    <span className="text-[#646A78] mr-1.5">补充</span>
                    {u.text}
                  </div>
                ))}
              </div>
            )}

            {showUpdateInput && (
              <div className="flex gap-2">
                <input
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  placeholder="补充进展..."
                  className="flex-1 h-8 px-3 rounded-full bg-white text-[12px] border border-[#EAECEF] focus:outline-none"
                />
                <button
                  onClick={handleAddUpdate}
                  className="px-3 h-8 rounded-full bg-[#111318] text-white text-[11px] font-medium"
                >
                  添加
                </button>
              </div>
            )}

            <div className="pt-2 border-t border-black/6 flex items-center justify-between">
              {card.settlement ? (
                <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#111318]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#F59E3F]" />
                  <span>{card.settlement.label}</span>
                </div>
              ) : (
                <>
                  <span className="text-[11px] text-[#646A78]">买后结案</span>
                  <button
                    onClick={() => setShowSettleSheet((v) => !v)}
                    className="px-2.5 py-1 rounded-full bg-white border border-[#DCDFE6] text-[11px] font-medium text-[#111318]"
                  >
                    填回执
                  </button>
                </>
              )}
            </div>

            {showSettleSheet && !card.settlement && (
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'saved');
                    setShowSettleSheet(false);
                  }}
                  className="py-1.5 rounded-[10px] bg-[#111318] text-white text-[11px] font-medium"
                >
                  听劝省下
                </button>
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'bought_happy');
                    setShowSettleSheet(false);
                  }}
                  className="py-1.5 rounded-[10px] bg-white text-[#111318] text-[11px] font-medium border border-[#DCDFE6]"
                >
                  已买真香
                </button>
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'regret');
                    setShowSettleSheet(false);
                  }}
                  className="py-1.5 rounded-[10px] bg-white text-[#111318] text-[11px] font-medium border border-[#DCDFE6]"
                >
                  踩坑预警
                </button>
              </div>
            )}
          </div>

          {showCommentForm && (
            <div className="rounded-[16px] bg-[#F7F8FA] p-3.5 space-y-2.5 border border-[#EAECEF]">
              <div className="flex items-center gap-1.5">
                {(['skip', 'buy', 'dupe'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStance(s)}
                    className={`px-3 py-1 rounded-full text-[12px] font-medium ${
                      stance === s ? 'bg-[#111318] text-white' : 'bg-white text-[#646A78] border border-[#EAECEF]'
                    }`}
                  >
                    {s === 'buy' ? '支持' : s === 'skip' ? '劝退' : '平替'}
                  </button>
                ))}
              </div>
              {stance === 'dupe' && (
                <div className="grid grid-cols-3 gap-2">
                  <input
                    value={dupeName}
                    onChange={(e) => setDupeName(e.target.value)}
                    placeholder="平替名"
                    className="col-span-2 h-8 px-3 rounded-[10px] bg-white border border-[#EAECEF] text-[12px] focus:outline-none"
                  />
                  <input
                    type="number"
                    value={dupePrice}
                    onChange={(e) => setDupePrice(e.target.value)}
                    placeholder="¥"
                    className="h-8 px-3 rounded-[10px] bg-white border border-[#EAECEF] text-[12px] focus:outline-none"
                  />
                </div>
              )}
              <textarea
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="写一句理由..."
                className="w-full p-2.5 rounded-[12px] bg-white border border-[#EAECEF] text-[13px] focus:outline-none resize-none"
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowCommentForm(false)} className="px-3 py-1 text-[12px] text-[#646A78]">
                  取消
                </button>
                <button
                  onClick={handlePostComment}
                  className="px-4 py-1 rounded-full bg-[#111318] text-white text-[12px] font-medium"
                >
                  发布
                </button>
              </div>
            </div>
          )}

          {/* Filter Pills + Clean Comments */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  ['all', `全部 ${card.comments.length}`],
                  ['skip', `劝退 ${card.comments.filter((c) => c.stance === 'skip').length}`],
                  ['buy', `支持 ${card.comments.filter((c) => c.stance === 'buy').length}`],
                  ['dupe', `平替 ${card.comments.filter((c) => c.stance === 'dupe').length}`],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setCommentFilter(k)}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-medium border transition-colors tabular-nums ${
                    commentFilter === k
                      ? 'bg-[#111318] text-white border-[#111318]'
                      : 'bg-white text-[#646A78] border-[#EAECEF]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#F0F1F5]">
              {filteredComments.map((cm) => (
                <div
                  key={cm.id}
                  className={`py-3 space-y-1.5 ${
                    cm.isGodAdvice ? 'bg-[#FCEFE4]/60 -mx-5 px-5 rounded-[14px]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        style={{ backgroundColor: cm.avatarBg }}
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                          cm.avatarBg === '#111318' ? 'text-white' : 'text-[#111318]'
                        }`}
                      >
                        {cm.avatarChar}
                      </div>
                      <span className="text-[13px] font-semibold text-[#111318]">{cm.author}</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#111318] shrink-0" />
                      <span className="px-1.5 py-0.5 rounded-full bg-[#F4F5F8] text-[10px] font-semibold text-[#111318]">
                        {cm.stance === 'buy' ? '支持' : cm.stance === 'skip' ? '劝退' : '平替'}
                      </span>
                    </div>
                    <button
                      onClick={() => onChatWithAuthor(cm, card.title)}
                      className="shrink-0 px-2.5 py-1 rounded-full border border-[#DCDFE6] bg-white text-[#111318] text-[11px] font-medium inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" strokeWidth={2} />
                      <span>聊</span>
                    </button>
                  </div>

                  {cm.isGodAdvice && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#111318] text-white text-[10px] font-semibold">
                      <Award className="w-3 h-3 text-[#F59E3F]" />
                      <span>神建议</span>
                    </span>
                  )}

                  <p className="text-[13px] leading-[1.55] text-[#111318]">{cm.content}</p>

                  {cm.dupeName && (
                    <div className="rounded-[10px] bg-[#F7F8FA] px-2.5 py-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-medium text-[#111318]">{cm.dupeName}</span>
                      {cm.dupePrice && <span className="font-semibold tabular-nums">¥{cm.dupePrice}</span>}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-0.5 text-[11px] text-[#646A78]">
                    <div className="flex items-center gap-3.5">
                      <button
                        onClick={() => onLikeComment(card.id, cm.id)}
                        className={`inline-flex items-center gap-1 ${cm.liked ? 'text-[#111318] font-semibold' : ''}`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{cm.likes}</span>
                      </button>
                      <button
                        onClick={() => onAwardGodAdvice(card.id, cm.id)}
                        className={`inline-flex items-center gap-1 ${cm.isGodAdvice ? 'text-[#111318] font-semibold' : ''}`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>神建议</span>
                      </button>
                      <button
                        onClick={() => onMarkCliche(card.id, cm.id)}
                        className={`inline-flex items-center gap-1 ${cm.markedCliche ? 'text-[#F59E3F]' : ''}`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span className="tabular-nums">凑数{cm.clicheCount > 0 ? ` ${cm.clicheCount}` : ''}</span>
                      </button>
                    </div>
                    <span>{cm.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#EAECEF] px-5 py-3 flex items-center gap-2.5 z-20">
          <button
            onClick={() => setShowCommentForm((v) => !v)}
            className="flex-1 h-11 rounded-full bg-[#111318] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5"
          >
            <MessageSquarePlus className="w-4 h-4" strokeWidth={2} />
            <span>写理由</span>
          </button>
          <button
            onClick={() => onOpenGroup(card.groupId)}
            className="h-11 px-4 rounded-full bg-[#F4F5F8] text-[#111318] text-[13px] font-semibold flex items-center justify-center gap-1.5"
          >
            <Users className="w-4 h-4" strokeWidth={2} />
            <span>进群</span>
          </button>
        </div>
      </div>
    </div>
  );
};
