import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  MessageCircleMore,
  Users,
  Stethoscope,
  CheckCircle2,
} from 'lucide-react';
import { CommentReplyTarget, FeedCard } from '../types';
import { getPostCardWaveTheme } from '../utils/cardTheme';
import { CommentThread } from './CommentThread';
import { commentCount } from '../utils/comments';
import { flushSync } from 'react-dom';
import { PostCommentBar, type CommentDraft } from './PostCommentBar';
import { StickerArt } from './StickerArt';

interface DetailModalProps {
  card: FeedCard;
  onClose: () => void;
  onOpenGroup: (groupId?: string) => void;
  onCallEmergency: (card: FeedCard) => void;
  onToggleWatch: () => void;
  onAddComment: (cardId: string, payload: CommentDraft, target?: CommentReplyTarget) => void;
  onAddAuthorUpdate: (cardId: string, text: string) => void;
  onSettleCard: (cardId: string, outcome: 'saved' | 'bought_happy' | 'regret') => void;
  collapsedThreads?: ReadonlySet<string>;
  onToggleThread: (commentId: string) => void;
  onLikeComment: (cardId: string, rootId: string, replyId?: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  card,
  onClose,
  onOpenGroup,
  onCallEmergency,
  onAddComment,
  onToggleWatch,
  onAddAuthorUpdate,
  onSettleCard,
  collapsedThreads,
  onToggleThread,
  onLikeComment,
}) => {
  const theme = getPostCardWaveTheme(card);
  const liquidStyle = { background: theme.liquidGradient, color: theme.liquidText };
  const [closing, setClosing] = useState(false);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [commentFilter, setCommentFilter] = useState<'all' | 'buy' | 'skip' | 'dupe'>('all');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [replyTarget, setReplyTarget] = useState<CommentReplyTarget>();
  const commentsSection = useRef<HTMLDivElement>(null);
  // Commit the composer during the tap so iOS can focus its textarea and show the keyboard.
  const openComposer = (target?: CommentReplyTarget) => flushSync(() => {
    setReplyTarget(target);
    setShowCommentForm(true);
  });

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

  const handlePostComment = (draft: CommentDraft) => {
    onAddComment(card.id, draft, replyTarget);
    if (replyTarget) return;
    setCommentFilter('all');
    requestAnimationFrame(() => commentsSection.current?.scrollIntoView({ block: 'start' }));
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
      className={`post-detail absolute inset-0 z-40 flex flex-col overflow-hidden ${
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
            {commentCount(card.comments)}
          </span>
        </button>
      </div>

      {/* Scrollable Two-Part Layout: Airy Light Top Half -> Full-Bleed Wave Story -> Pure-White Clean Comments */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-none no-scrollbar">
        {/* Top Title Row — Directly on Light Gradient, ZERO outer box! */}
        <div className="shrink-0 px-5 pt-4 pb-1 space-y-1">
          <div className="flex items-center justify-between detail-label font-display font-bold tracking-[0.08em] uppercase text-[#646A78]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.waveFront }} />
              <span>{card.category}</span>
            </span>
            {card.price && <span>预算</span>}
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="font-display detail-title font-black tracking-[-0.025em] text-[#0D0E12] leading-tight truncate">
              {card.title}
            </h1>
            {card.price && (
              <span className="shrink-0 font-display detail-price font-black tracking-[-0.02em] text-[#0D0E12] tabular-nums">
                ¥{card.price.toLocaleString()}
              </span>
            )}
          </div>
        </div>

        {/* Middle Hero Visual + Floating Left Specs + Floating Right Gauge (ZERO white box!) */}
        <div className="relative h-[220px] shrink-0 px-5 flex items-center justify-between overflow-x-clip -mb-7">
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
              <div className="detail-label font-medium text-[#646A78]">剩余</div>
              <div className="font-display text-[15px] font-extrabold text-[#0D0E12] tabular-nums leading-tight">
                {card.timeLeft ? card.timeLeft.replace('剩 ', '').replace('截止', '') : '进行中'}
              </div>
            </div>
            <div>
              <div className="detail-label font-medium text-[#646A78]">参与</div>
              <div className="font-display text-[15px] font-extrabold text-[#0D0E12] tabular-nums leading-tight">
                {totalVotes > 0 ? `${totalVotes}人` : '1.4万人'}
              </div>
            </div>
            <div>
              <div className="detail-label font-medium text-[#646A78]">理由</div>
              <div className="font-display text-[15px] font-extrabold text-[#0D0E12] tabular-nums leading-tight">
                {commentCount(card.comments)}条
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
            <div className="detail-label font-medium text-[#646A78]">劝退率</div>
          </div>
        </div>

        {/* Full-Bleed Primary-Color Wave Section (Carries Author Story with line-clamp-3) */}
        <div className={`relative z-[18] flex grow shrink-0 flex-col overflow-x-clip [--comment-radius:28px] ${closing ? 'animate-lumo-wave-out' : 'animate-lumo-wave-rise'}`}>
          <div className="pointer-events-none relative h-[42px] w-[112%] -ml-[6%] -mb-[1px]" aria-hidden="true">
            <svg viewBox="0 0 420 46" preserveAspectRatio="none" className="absolute inset-0 w-full h-full animate-wave-slow">
              <path
                d="M0 24 C 48 36, 96 38, 152 24 C 218 8, 258 30, 318 16 C 362 6, 392 14, 420 22 L 420 46 L 0 46 Z"
                fill={theme.waveBack}
                fillOpacity={theme.usesPublishedColor ? 0.85 : 0.86}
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

          <div style={liquidStyle} className="w-full px-5 pt-4 pb-[calc(0.75rem+var(--comment-radius))] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display text-[13px] font-bold opacity-90">@{card.author}</span>
              <div className="flex items-center gap-1.5">
                {card.price && card.price >= 500 && (
                  <button
                    onClick={() => onCallEmergency(card)}
                    className="px-2.5 py-1 rounded-full bg-white/18 detail-label font-semibold inline-flex items-center gap-1 active:scale-95"
                  >
                    <Stethoscope className="w-3 h-3" />
                    <span>急诊</span>
                  </button>
                )}
                <button
                  onClick={() => setShowUpdateInput((v) => !v)}
                  className="px-2.5 py-1 rounded-full bg-white/18 detail-label font-semibold active:scale-95"
                >
                  补充
                </button>
                {!card.settlement ? (
                  <button
                    onClick={() => setShowSettleSheet((v) => !v)}
                    className="px-2.5 py-1 rounded-full bg-white text-[#0D0E12] detail-label font-bold active:scale-95"
                  >
                    结案
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/20 detail-label font-bold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>已结案</span>
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className={`detail-body leading-[1.65] opacity-95 ${storyExpanded ? '' : 'line-clamp-3'}`}>
                {card.story}
              </p>
              {(card.story.length > 60 || card.authorUpdates.length > 0) && (
                <button
                  onClick={() => setStoryExpanded((v) => !v)}
                  className="mt-1.5 text-[12px] font-bold opacity-80 underline underline-offset-4"
                >
                  {storyExpanded ? '收起' : '展开'}
                </button>
              )}
            </div>

            {card.authorUpdates.length > 0 && storyExpanded && (
              <div className="pt-2 border-t border-white/20 space-y-1.5">
                {card.authorUpdates.map((u) => (
                  <p key={u.id} className="text-[13px] opacity-90 leading-relaxed">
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
                  className="py-2 rounded-full bg-white/20 text-[12px] font-bold"
                >
                  踩坑预警
                </button>
              </div>
            )}
          </div>

          {/* Seamless Pure-White Clean Comments Section (ZERO box-in-box nesting!) */}
          <div ref={commentsSection} className="grow bg-white rounded-t-[var(--comment-radius)] -mt-[var(--comment-radius)] px-5 pt-5 pb-32 space-y-5 min-h-[340px]">
            {card.comments.length === 0 ? (
              <div className="flex min-h-44 flex-col items-center justify-center gap-3">
                <div aria-hidden="true" className="relative flex h-12 w-20 items-center justify-center text-[#B8BBC3]">
                  <div className="absolute bottom-1 h-6 w-16 rounded-full bg-[#F0F1F3]" />
                  <MessageCircleMore size={40} strokeWidth={1.3} fill="white" className="relative -rotate-6" />
                </div>
                <p className="detail-action text-[#757B87]">还没有评论哦</p>
                <button onClick={() => openComposer()} aria-haspopup="dialog" className="rounded-full border border-black/15 px-5 py-2 detail-action font-semibold">抢首屏</button>
              </div>
            ) : (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {(
                  [
                    ['all', `全部 ${commentCount(card.comments)}`],
                    ['skip', `拆 ${commentCount(card.comments.filter((c) => c.stance === 'skip'))}`],
                    ['buy', `准 ${commentCount(card.comments.filter((c) => c.stance === 'buy'))}`],
                    ['dupe', `平替 ${commentCount(card.comments.filter((c) => c.stance === 'dupe'))}`],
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
            )}

            {card.comments.length > 0 && filteredComments.length === 0 && (
              <p className="py-6 text-center detail-action text-[#757B87]">这个立场还没有评论</p>
            )}

            <div>
              {filteredComments.map(comment => (
                <CommentThread key={comment.id} comment={comment} onReply={openComposer}
                  expanded={!collapsedThreads?.has(comment.id)} onToggle={() => onToggleThread(comment.id)}
                  onLike={(rootId, replyId) => onLikeComment(card.id, rootId, replyId)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <PostCommentBar
        open={showCommentForm}
        replyTarget={showCommentForm ? replyTarget : undefined}
        onOpenChange={open => open ? openComposer() : setShowCommentForm(false)}
        watched={Boolean(card.userWatching)}
        watchCount={card.watchCount ?? 0}
        onToggleWatch={onToggleWatch}
        onSend={handlePostComment}
      />
    </div>
  );
};
