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
  Plus,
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

  // Semi-circle gauge angle (-90deg = 0% buy / full skip, +90deg = 100% buy)
  const gaugeAngleDeg = -90 + (buyPct / 100) * 180;

  const filteredComments = card.comments.filter((c) =>
    commentFilter === 'all' ? true : c.stance === commentFilter
  );

  const triggerClose = () => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 220);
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
      style={{
        background: `linear-gradient(180deg, ${theme.skyFrom} 0%, ${theme.skyTo} 44%, ${theme.waveFront} 100%)`,
      }}
      className={`absolute inset-0 z-40 flex flex-col overflow-hidden transition-all duration-200 ${
        closing ? 'opacity-0 scale-[0.96]' : 'animate-lumo-backdrop'
      }`}
    >
      {/* Top Floating Navigation (Crisp white circular back + group pill) */}
      <div className="relative z-30 pt-[44px] sm:pt-[48px] px-4 flex items-center justify-between shrink-0">
        <button
          onClick={triggerClose}
          aria-label="返回"
          className="w-10 h-10 rounded-full bg-white/95 text-[#111318] shadow-[0_6px_18px_rgba(17,19,24,0.08)] flex items-center justify-center active:scale-95 transition-transform"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.4} />
        </button>

        <span
          style={{ color: theme.pillText }}
          className="px-3.5 py-1.5 rounded-full bg-white/92 backdrop-blur-sm shadow-[0_4px_12px_rgba(17,19,24,0.05)] text-[11px] font-bold tracking-wide"
        >
          {card.category} · @{card.author}
        </span>

        <button
          onClick={() => onOpenGroup(card.groupId)}
          aria-label="进入审批群"
          className="w-10 h-10 rounded-full bg-white/95 text-[#111318] shadow-[0_6px_18px_rgba(17,19,24,0.08)] flex items-center justify-center active:scale-95 transition-transform"
        >
          <Users className="w-4 h-4" strokeWidth={2.2} />
        </button>
      </div>

      {/* Lumo Hero Stage: Giant Watermark + Left Specs + Enlarged Dropping Center Cutout + Right Consensus Gauge */}
      <div className="relative shrink-0 h-[228px] px-4 flex items-center justify-between overflow-visible -mb-7">
        {/* Giant Watermark Typography behind Cutout */}
        <div
          aria-hidden="true"
          style={{ color: theme.watermarkColor }}
          className="pointer-events-none absolute inset-x-0 top-[42%] -translate-y-1/2 text-center text-[92px] font-black tracking-[-0.04em] leading-none select-none whitespace-nowrap animate-lumo-watermark z-[5]"
        >
          {theme.watermark}
        </div>

        {/* Left Column: Crisp Spec Metrics */}
        <div className="relative z-20 w-[76px] space-y-2.5 animate-lumo-side-left -mt-5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#646A78]">预算</div>
            <div className="text-[16px] font-extrabold text-[#111318] tabular-nums leading-tight mt-0.5">
              {card.price ? `¥${card.price.toLocaleString()}` : '免费局'}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#646A78]">判官理由</div>
            <div className="text-[15px] font-extrabold text-[#111318] tabular-nums leading-tight mt-0.5">
              {card.comments.length} 条
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#646A78]">倒计时</div>
            <div className="text-[11px] font-bold text-[#111318]/80 leading-tight mt-0.5">
              {card.timeLeft ? card.timeLeft.replace('剩 ', '') : '进行中'}
            </div>
          </div>
        </div>

        {/* Center Hero Cutout Dropping In & Dipping into the Rising Waves */}
        <div className="relative z-[12] flex-1 flex items-center justify-center translate-y-2 animate-lumo-hero-drop">
          <StickerArt card={card} compact />
        </div>

        {/* Right Column: Lumo Semi-Circle Consensus Gauge Dial */}
        <div className="relative z-20 w-[76px] flex flex-col items-center animate-lumo-side-right -mt-5">
          <div className="w-[78px] h-[52px] relative flex items-end justify-center">
            <svg viewBox="0 0 100 60" className="w-full h-full overflow-visible">
              {/* Background Semi-Circle Track */}
              <path
                d="M 10 52 A 40 40 0 0 1 90 52"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.85"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Active Consensus Arc */}
              <path
                d="M 10 52 A 40 40 0 0 1 90 52"
                fill="none"
                stroke={theme.waveFront}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="126"
                strokeDashoffset={126 - (buyPct / 100) * 126}
                className="transition-all duration-700"
              />
              {/* Dynamic Needle */}
              <g
                style={{
                  transformOrigin: '50px 52px',
                  transform: `rotate(${gaugeAngleDeg}deg)`,
                  transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <line x1="50" y1="52" x2="50" y2="20" stroke="#111318" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="50" cy="52" r="4.5" fill="#111318" />
              </g>
            </svg>
          </div>
          <div className="text-[11px] font-extrabold text-[#111318] tabular-nums mt-1">
            {totalVotes > 0 ? `准 ${buyPct}%` : '热度高'}
          </div>
          <div className="text-[10px] font-medium text-[#646A78] tabular-nums">
            {totalVotes > 0 ? `拆 ${skipPct}%` : `${card.comments.length} 讨论`}
          </div>
        </div>
      </div>

      {/* Rising Same-Hue Layered Wave Detail Sheet (Sweeps Over Lower Edge of Cutout!) */}
      <div className="relative z-[18] flex-1 flex flex-col min-h-0 animate-lumo-wave-rise">
        {/* 3-Layer SVG Ocean Wave Crest */}
        <div className="pointer-events-none relative h-[48px] w-[116%] -ml-[8%] shrink-0 -mb-1" aria-hidden="true">
          <svg viewBox="0 0 440 60" preserveAspectRatio="none" className="absolute inset-0 w-full h-full animate-wave-slow">
            <path
              d="M0 24 C 90 0, 175 46, 265 20 C 340 0, 395 34, 440 16 L 440 60 L 0 60 Z"
              fill={theme.waveBack}
              fillOpacity="0.72"
            />
          </svg>
          <svg viewBox="0 0 440 60" preserveAspectRatio="none" className="absolute inset-0 w-full h-full animate-wave-mid">
            <path
              d="M0 32 C 100 10, 190 52, 285 26 C 355 8, 405 38, 440 24 L 440 60 L 0 60 Z"
              fill={theme.waveMid}
              fillOpacity="0.88"
            />
            <path
              d="M0 32 C 100 10, 190 52, 285 26 C 355 8, 405 38, 440 24"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="1.8"
            />
          </svg>
          <svg viewBox="0 0 440 60" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            <path
              d="M0 40 C 110 20, 205 56, 315 32 C 375 20, 415 38, 440 32 L 440 60 L 0 60 Z"
              fill={theme.waveFront}
            />
          </svg>
        </div>

        {/* Same-Hue Wave Header Banner */}
        <div style={{ backgroundColor: theme.waveFront }} className="px-5 pt-1 pb-4 text-white shrink-0 relative">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[19px] font-bold tracking-[-0.02em] text-white leading-snug">
                {card.title}
              </h2>
              <p className="text-[12px] text-white/85 mt-0.5 line-clamp-1">{card.subtitle}</p>
            </div>
            {card.price && card.price >= 500 && (
              <button
                onClick={() => onCallEmergency(card)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-white text-[#111318] text-[11px] font-bold inline-flex items-center gap-1 shadow-sm active:scale-95"
              >
                <Stethoscope className="w-3.5 h-3.5" style={{ color: theme.waveFront }} />
                <span>急诊</span>
              </button>
            )}
          </div>
        </div>

        {/* Crisp White Rounded Scroll Body */}
        <div className="flex-1 bg-white rounded-t-[28px] -mt-2 flex flex-col min-h-0 overflow-hidden relative shadow-[0_-8px_24px_rgba(17,19,24,0.08)]">
          <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-24 space-y-3.5">
            {/* Story + Author Update + Settlement */}
            <div
              style={{ backgroundColor: theme.skyFrom }}
              className="rounded-[20px] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#111318]">@{card.author} 的纠结</span>
                <button
                  onClick={() => setShowUpdateInput((v) => !v)}
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#646A78] bg-white px-2.5 py-0.5 rounded-full"
                >
                  <Plus className="w-3 h-3" />
                  <span>补充</span>
                </button>
              </div>

              <p className="text-[13px] leading-[1.6] text-[#111318]/85">{card.story}</p>

              {card.authorUpdates.length > 0 && (
                <div className="pt-2 border-t border-black/6 space-y-1.5">
                  {card.authorUpdates.map((u) => (
                    <div key={u.id} className="bg-white/90 rounded-[12px] px-3 py-2 text-[12px] text-[#111318]">
                      <span className="font-semibold mr-1.5" style={{ color: theme.waveFront }}>
                        补充
                      </span>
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
                    className="flex-1 h-8 px-3 rounded-full bg-white text-[12px] border border-black/8 focus:outline-none"
                  />
                  <button
                    onClick={handleAddUpdate}
                    className="px-3 h-8 rounded-full bg-[#111318] text-white text-[11px] font-semibold"
                  >
                    添加
                  </button>
                </div>
              )}

              <div className="pt-2 border-t border-black/6 flex items-center justify-between">
                {card.settlement ? (
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#111318]">
                    <CheckCircle2 className="w-3.5 h-3.5" style={{ color: theme.waveFront }} />
                    <span>{card.settlement.label}</span>
                  </div>
                ) : (
                  <>
                    <span className="text-[11px] font-medium text-[#646A78]">买后结案回执</span>
                    <button
                      onClick={() => setShowSettleSheet((v) => !v)}
                      className="px-2.5 py-1 rounded-full bg-white text-[11px] font-semibold text-[#111318] shadow-xs"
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
                    className="py-1.5 rounded-[10px] bg-[#111318] text-white text-[11px] font-semibold"
                  >
                    听劝省下
                  </button>
                  <button
                    onClick={() => {
                      onSettleCard(card.id, 'bought_happy');
                      setShowSettleSheet(false);
                    }}
                    className="py-1.5 rounded-[10px] bg-white text-[#111318] text-[11px] font-semibold"
                  >
                    已买真香
                  </button>
                  <button
                    onClick={() => {
                      onSettleCard(card.id, 'regret');
                      setShowSettleSheet(false);
                    }}
                    className="py-1.5 rounded-[10px] bg-white text-[#111318] text-[11px] font-semibold"
                  >
                    踩坑预警
                  </button>
                </div>
              )}
            </div>

            {showCommentForm && (
              <div className="rounded-[18px] bg-[#F7F8FA] p-3.5 space-y-2.5 border border-[#EAECEF]">
                <div className="flex items-center gap-1.5">
                  {(['skip', 'buy', 'dupe'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStance(s)}
                      className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                        stance === s ? 'bg-[#111318] text-white' : 'bg-white text-[#646A78] border border-[#EAECEF]'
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
                    style={{ backgroundColor: theme.waveFront }}
                    className="px-4 py-1 rounded-full text-white text-[12px] font-semibold"
                  >
                    发布
                  </button>
                </div>
              </div>
            )}

            {/* Filter Pills + Comments */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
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
                    className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors tabular-nums ${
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
                      cm.isGodAdvice ? 'bg-[#FEF8E8] -mx-5 px-5 rounded-[14px]' : ''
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
                          {cm.stance === 'buy' ? '准' : cm.stance === 'skip' ? '拆' : '平替'}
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
                        <Award className="w-3 h-3 text-[#EAAB35]" />
                        <span>神建议</span>
                      </span>
                    )}

                    <p className="text-[13px] leading-[1.55] text-[#111318]">{cm.content}</p>

                    {cm.dupeName && (
                      <div className="rounded-[12px] bg-[#F7F8FA] px-3 py-1.5 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-[#111318]">{cm.dupeName}</span>
                        {cm.dupePrice && <span className="font-bold tabular-nums">¥{cm.dupePrice}</span>}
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
                          className={`inline-flex items-center gap-1 ${cm.markedCliche ? 'text-[#E75C86]' : ''}`}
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

          {/* Sticky Bottom Action Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#F0F1F5] px-5 py-3 flex items-center gap-2.5 z-20">
            <button
              onClick={() => setShowCommentForm((v) => !v)}
              style={{ backgroundColor: theme.waveFront }}
              className="flex-1 h-11 rounded-full text-white text-[13px] font-bold flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(17,19,24,0.12)] active:scale-[0.98] transition-transform"
            >
              <MessageSquarePlus className="w-4 h-4" strokeWidth={2.2} />
              <span>写审判理由</span>
            </button>
            <button
              onClick={() => onOpenGroup(card.groupId)}
              className="h-11 px-4 rounded-full bg-[#111318] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 active:scale-[0.98]"
            >
              <Users className="w-4 h-4" strokeWidth={2} />
              <span>进群</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
