import React, { useState } from 'react';
import {
  ChevronLeft,
  MessageSquarePlus,
  Users,
  Stethoscope,
  ThumbsUp,
  Award,
  Flag,
  MessageCircle,
  CheckCircle2,
  BadgeCheck,
} from 'lucide-react';
import { CommentItem, FeedCard } from '../types';
import { getCardWaveTheme } from '../utils/cardTheme';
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
  const theme = getCardWaveTheme(card);
  const [closing, setClosing] = useState(false);
  const [storyExpanded, setStoryExpanded] = useState(false);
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
  const gaugeAngleDeg = -90 + (skipPct / 100) * 180;

  const filteredComments = card.comments.filter((c) =>
    commentFilter === 'all' ? true : c.stance === commentFilter
  );

  const triggerClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 330);
  };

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
    <div
      style={{ background: theme.skyRadial }}
      className={`absolute inset-0 z-40 flex flex-col overflow-hidden ${
        closing ? 'animate-lumo-backdrop-out pointer-events-none' : 'animate-lumo-backdrop'
      }`}
    >
      {/* Top Floating Nav Bar (Lumo Reference: Back + Centered Wordmark + Group) */}
      <div className="relative z-30 pt-[44px] sm:pt-[48px] px-5 flex items-center justify-between shrink-0">
        <button
          onClick={triggerClose}
          aria-label="返回"
          className="lumo-glass-pill w-10 h-10 rounded-full text-[#0D0E12] flex items-center justify-center active:scale-95 transition-transform"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.4} />
        </button>

        <span className="font-watermark text-[17px] font-extrabold tracking-[-0.03em] text-[#0D0E12]">
          拆签.
        </span>

        <button
          onClick={() => onOpenGroup(card.groupId)}
          aria-label="进群"
          className="lumo-glass-pill w-10 h-10 rounded-full text-[#0D0E12] flex items-center justify-center active:scale-95 transition-transform relative"
        >
          <Users className="w-4 h-4" strokeWidth={2.1} />
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0D0E12] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
            {card.comments.length}
          </span>
        </button>
      </div>

      {/* Scrollable Two-Part Layout: Airy Light Top Half -> Full-Bleed Wave Story -> Pure-White Clean Comments */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Top Title Row — Directly on Light Gradient, ZERO outer box! */}
        <div className="px-5 pt-4 pb-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-display font-bold tracking-[0.08em] uppercase text-[#646A78]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.waveFront }} />
              <span>{card.category}</span>
            </span>
            {card.price && <span>预算</span>}
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="font-display text-[23px] font-black tracking-[-0.025em] text-[#0D0E12] leading-tight truncate">
              {card.title}
            </h1>
            {card.price && (
              <span className="shrink-0 font-display text-[24px] font-black tracking-[-0.02em] text-[#0D0E12] tabular-nums">
                ¥{card.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Middle Hero Visual + Floating Left Specs + Floating Right Gauge (ZERO white box!) */}
        <div className="relative h-[220px] px-5 flex items-center justify-between overflow-visible -mb-7">
          {/* Fully-Visible Colored Gradient Watermark Typography */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage: theme.watermarkGradient,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              fontSize: theme.watermarkSize,
            }}
            className={`pointer-events-none absolute inset-x-0 px-3 top-[38%] -translate-y-1/2 text-center font-display font-extrabold tracking-[-0.035em] leading-none select-none whitespace-nowrap z-[5] ${
              closing ? 'animate-lumo-watermark-out' : 'animate-lumo-watermark'
            }`}
          >
            {theme.watermark}
          </div>

          {/* Left: 3 Minimal Floating Metric Lines */}
          <div
            className={`relative z-20 w-[78px] space-y-3 -mt-4 ${
              closing ? 'animate-lumo-side-left-out' : 'animate-lumo-side-left'
            }`}
          >
            <div>
              <div className="text-[11px] font-medium text-[#646A78]">剩余</div>
              <div className="font-display text-[15px] font-extrabold text-[#0D0E12] tabular-nums leading-tight">
                {card.timeLeft ? card.timeLeft.replace('剩 ', '').replace('截止', '') : '进行中'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#646A78]">参与</div>
              <div className="font-display text-[15px] font-extrabold text-[#0D0E12] tabular-nums leading-tight">
                {totalVotes > 0 ? `${totalVotes}人` : '1.4万人'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-[#646A78]">理由</div>
              <div className="font-display text-[15px] font-extrabold text-[#0D0E12] tabular-nums leading-tight">
                {card.comments.length}条
              </div>
            </div>
          </div>

          {/* Center: Enlarged Cutout Product Dropping In / Rising Out */}
          <div
            className={`relative z-[12] flex-1 flex items-center justify-center translate-y-2 ${
              closing ? 'animate-lumo-hero-out' : 'animate-lumo-hero-drop'
            }`}
          >
            <StickerArt card={card} compact />
          </div>

          {/* Right: Floating Semi-Circle Impulse/Dissuasion Gauge */}
          <div
            className={`relative z-20 w-[78px] flex flex-col items-center -mt-4 ${
              closing ? 'animate-lumo-side-right-out' : 'animate-lumo-side-right'
            }`}
          >
            <div className="w-[74px] h-[48px] relative flex items-end justify-center">
              <svg viewBox="0 0 100 60" className="w-full h-full overflow-visible">
                <path
                  d="M 10 52 A 40 40 0 0 1 90 52"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.9"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 52 A 40 40 0 0 1 90 52"
                  fill="none"
                  stroke={theme.waveFront}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="126"
                  strokeDashoffset={126 - (skipPct / 100) * 126}
                  className="transition-all duration-700"
                />
                <g
                  style={{
                    transformOrigin: '50px 52px',
                    transform: `rotate(${gaugeAngleDeg}deg)`,
                    transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <line x1="50" y1="52" x2="50" y2="20" stroke="#0D0E12" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="50" cy="52" r="4.5" fill="#0D0E12" />
                </g>
              </svg>
            </div>
            <div className="font-display text-[14px] font-black text-[#0D0E12] tabular-nums mt-1">
              {totalVotes > 0 ? `${skipPct}%` : '高热'}
            </div>
            <div className="text-[11px] font-medium text-[#646A78]">劝退率</div>
          </div>
        </div>

        {/* Full-Bleed Primary-Color Wave Section (Carries Author Story with line-clamp-3) */}
        <div className={`relative z-[18] ${closing ? 'animate-lumo-wave-out' : 'animate-lumo-wave-rise'}`}>
          <div className="pointer-events-none relative h-[42px] w-[112%] -ml-[6%] -mb-[1px]" aria-hidden="true">
            <svg viewBox="0 0 420 46" preserveAspectRatio="none" className="absolute inset-0 w-full h-full animate-wave-slow">
              <path
                d="M0 24 C 48 36, 96 38, 152 24 C 218 8, 258 30, 318 16 C 362 6, 392 14, 420 22 L 420 46 L 0 46 Z"
                fill={theme.waveBack}
                fillOpacity="0.86"
              />
            </svg>
            <svg viewBox="0 0 420 46" preserveAspectRatio="none" className="absolute inset-0 w-full h-full animate-wave-mid">
              <path
                d="M0 34 C 66 24, 134 40, 214 31 C 288 22, 356 41, 420 30"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.62"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          <div style={{ background: theme.liquidGradient }} className="w-full px-5 pt-4 pb-6 text-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display text-[13px] font-bold text-white/90">@{card.author}</span>
              <div className="flex items-center gap-1.5">
                {card.price && card.price >= 500 && (
                  <button
                    onClick={() => onCallEmergency(card)}
                    className="px-2.5 py-1 rounded-full bg-white/18 text-white text-[11px] font-semibold inline-flex items-center gap-1 active:scale-95"
                  >
                    <Stethoscope className="w-3 h-3" />
                    <span>急诊</span>
                  </button>
                )}
                <button
                  onClick={() => setShowUpdateInput((v) => !v)}
                  className="px-2.5 py-1 rounded-full bg-white/18 text-white text-[11px] font-semibold active:scale-95"
                >
                  补充
                </button>
                {!card.settlement ? (
                  <button
                    onClick={() => setShowSettleSheet((v) => !v)}
                    className="px-2.5 py-1 rounded-full bg-white text-[#0D0E12] text-[11px] font-bold active:scale-95"
                  >
                    结案
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>已结案</span>
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className={`text-[14px] leading-[1.65] text-white/95 ${storyExpanded ? '' : 'line-clamp-3'}`}>
                {card.story}
              </p>
              {card.story.length > 60 && (
                <button
                  onClick={() => setStoryExpanded((v) => !v)}
                  className="mt-1.5 text-[12px] font-bold text-white/80 underline underline-offset-4"
                >
                  {storyExpanded ? '收起' : '展开'}
                </button>
              )}
            </div>

            {card.authorUpdates.length > 0 && storyExpanded && (
              <div className="pt-2 border-t border-white/20 space-y-1.5">
                {card.authorUpdates.map((u) => (
                  <p key={u.id} className="text-[13px] text-white/90 leading-relaxed">
                    补充：{u.text}
                  </p>
                ))}
              </div>
            )}

            {showUpdateInput && (
              <div className="flex gap-2 pt-1">
                <input
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  placeholder="补充进展..."
                  className="flex-1 h-9 px-3.5 rounded-full bg-white/95 text-[#0D0E12] text-[13px] focus:outline-none"
                />
                <button
                  onClick={handleAddUpdate}
                  className="px-4 h-9 rounded-full bg-[#0D0E12] text-white text-[12px] font-bold"
                >
                  添加
                </button>
              </div>
            )}

            {showSettleSheet && !card.settlement && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'saved');
                    setShowSettleSheet(false);
                  }}
                  className="py-2 rounded-full bg-[#0D0E12] text-white text-[12px] font-bold"
                >
                  听劝省下
                </button>
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'bought_happy');
                    setShowSettleSheet(false);
                  }}
                  className="py-2 rounded-full bg-white text-[#0D0E12] text-[12px] font-bold"
                >
                  已买真香
                </button>
                <button
                  onClick={() => {
                    onSettleCard(card.id, 'regret');
                    setShowSettleSheet(false);
                  }}
                  className="py-2 rounded-full bg-white/20 text-white text-[12px] font-bold"
                >
                  踩坑预警
                </button>
              </div>
            )}
          </div>

          {/* Seamless Pure-White Clean Comments Section (ZERO box-in-box nesting!) */}
          <div className="bg-white rounded-t-[28px] -mt-3 px-5 pt-5 pb-8 space-y-5 min-h-[340px]">
            {showCommentForm && (
              <div className="rounded-[20px] bg-[#F5F5F7] p-4 space-y-3">
                <div className="flex items-center gap-2">
                  {(['skip', 'buy', 'dupe'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStance(s)}
                      className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold ${
                        stance === s ? 'bg-[#0D0E12] text-white' : 'bg-white text-[#646A78]'
                      }`}
                    >
                      {s === 'buy' ? '准' : s === 'skip' ? '拆' : '平替'}
                    </button>
                  ))}
                </div>
                {stance === 'dupe' && (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={dupeName}
                      onChange={(e) => setDupeName(e.target.value)}
                      placeholder="平替名"
                      className="col-span-2 h-9 px-3 rounded-[12px] bg-white text-[13px] focus:outline-none"
                    />
                    <input
                      type="number"
                      value={dupePrice}
                      onChange={(e) => setDupePrice(e.target.value)}
                      placeholder="¥"
                      className="h-9 px-3 rounded-[12px] bg-white text-[13px] focus:outline-none"
                    />
                  </div>
                )}
                <textarea
                  rows={2}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="写一句理由..."
                  className="w-full p-3 rounded-[14px] bg-white text-[13px] focus:outline-none resize-none"
                />
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowCommentForm(false)} className="px-3 py-1.5 text-[12px] text-[#646A78]">
                    取消
                  </button>
                  <button
                    onClick={handlePostComment}
                    style={{ background: theme.liquidGradient }}
                    className="px-4 py-1.5 rounded-full text-white text-[12px] font-bold"
                  >
                    发布
                  </button>
                </div>
              </div>
            )}

            {/* Clean Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {(
                [
                  ['all', `全部 ${card.comments.length}`],
                  ['skip', `拆 ${card.comments.filter((c) => c.stance === 'skip').length}`],
                  ['buy', `准 ${card.comments.filter((c) => c.stance === 'buy').length}`],
                  ['dupe', `平替 ${card.comments.filter((c) => c.stance === 'dupe').length}`],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setCommentFilter(k)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full font-display text-[12px] font-semibold transition-colors tabular-nums ${
                    commentFilter === k ? 'bg-[#0D0E12] text-white' : 'bg-[#F5F5F7] text-[#646A78]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Clean Airy Comments List */}
            <div className="divide-y divide-[#F2F3F7]">
              {filteredComments.map((cm) => (
                <div
                  key={cm.id}
                  className={`py-4 space-y-2 ${cm.isGodAdvice ? 'bg-[#FEF8E8]/70 -mx-5 px-5' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        style={{ backgroundColor: cm.avatarBg }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${
                          cm.avatarBg === '#111318' ? 'text-white' : 'text-[#0D0E12]'
                        }`}
                      >
                        {cm.avatarChar}
                      </div>
                      <span className="text-[14px] font-bold text-[#0D0E12]">{cm.author}</span>
                      <BadgeCheck className="w-3.5 h-3.5 text-[#0D0E12] shrink-0" />
                      <span className="px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-bold text-[#0D0E12]">
                        {cm.stance === 'buy' ? '准' : cm.stance === 'skip' ? '拆' : '平替'}
                      </span>
                    </div>
                    <button
                      onClick={() => onChatWithAuthor(cm, card.title)}
                      className="shrink-0 px-3 py-1 rounded-full bg-[#F5F5F7] text-[#0D0E12] text-[12px] font-semibold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" strokeWidth={2} />
                      <span>聊</span>
                    </button>
                  </div>

                  <p className="text-[14px] leading-[1.6] text-[#1D2029]">{cm.content}</p>

                  {cm.dupeName && (
                    <div className="flex items-center justify-between text-[13px] pt-0.5 text-[#4B505E]">
                      <span className="font-semibold text-[#0D0E12]">平替 · {cm.dupeName}</span>
                      {cm.dupePrice && <span className="font-display font-bold text-[#0D0E12] tabular-nums">¥{cm.dupePrice}</span>}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1 text-[12px] text-[#8E94A4]">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => onLikeComment(card.id, cm.id)}
                        className={`inline-flex items-center gap-1 ${cm.liked ? 'text-[#0D0E12] font-bold' : ''}`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{cm.likes}</span>
                      </button>
                      <button
                        onClick={() => onAwardGodAdvice(card.id, cm.id)}
                        className={`inline-flex items-center gap-1 ${cm.isGodAdvice ? 'text-[#0D0E12] font-bold' : ''}`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>神建议</span>
                      </button>
                      <button
                        onClick={() => onMarkCliche(card.id, cm.id)}
                        className={`inline-flex items-center gap-1 ${cm.markedCliche ? 'text-[#E35B87]' : ''}`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>凑数</span>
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

      {/* Clean Sticky Bottom Bar (2-3 char buttons) */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-2xl px-5 py-3.5 flex items-center gap-3 z-30 shadow-[0_-8px_24px_rgba(17,19,24,0.04)]">
        <button
          onClick={() => setShowCommentForm((v) => !v)}
          style={{ background: theme.liquidGradient }}
          className="flex-1 h-11 rounded-full text-white font-display text-[14px] font-bold flex items-center justify-center gap-1.5 shadow-[0_10px_22px_rgba(17,19,24,0.14)] active:scale-[0.98] transition-transform"
        >
          <MessageSquarePlus className="w-4 h-4" strokeWidth={2.2} />
          <span>写理由</span>
        </button>
        <button
          onClick={() => onOpenGroup(card.groupId)}
          className="h-11 px-5 rounded-full bg-[#0D0E12] text-white font-display text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-[0_8px_18px_rgba(13,14,18,0.16)] active:scale-[0.98]"
        >
          <Users className="w-4 h-4" strokeWidth={2} />
          <span>进群</span>
        </button>
      </div>
    </div>
  );
};
