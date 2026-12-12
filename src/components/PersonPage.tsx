import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, UserCheck, UserPlus } from 'lucide-react';
import type { GuestQuizScore } from '../data/guestQuizScores';
import type { FeedCard } from '../types';
import { ProfileSummary } from './ProfileSummary';

export function ProfilePageFrame({ children, onBack, hidden }: {
  children: ReactNode; onBack: () => void; hidden: boolean;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<HTMLElement>(null);
  useEffect(() => {
    if (hidden) return;
    const previous = document.activeElement;
    frame.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [hidden]);
  return <section ref={frame} tabIndex={-1} hidden={hidden} className="absolute inset-0 z-[100] overflow-hidden bg-white outline-none"
    onTouchStart={event => {
      const t = event.touches[0];
      start.current = event.touches.length === 1 && t.clientX - event.currentTarget.getBoundingClientRect().left <= 24
        ? { x: t.clientX, y: t.clientY } : null;
    }}
    onTouchCancel={() => { start.current = null; }}
    onTouchEnd={event => {
      const from = start.current;
      start.current = null;
      if (!from || event.touches.length) return;
      const t = event.changedTouches[0];
      const dx = t.clientX - from.x;
      if (dx > 64 && dx > 2 * Math.abs(t.clientY - from.y)) onBack();
    }}>
    {children}
  </section>;
}

export function PersonPageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return <header className="relative flex shrink-0 items-center justify-center border-b border-black/5 bg-white px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
    <button onClick={onBack} aria-label="返回上一页" className="absolute left-4 grid size-9 place-items-center rounded-full bg-[#F4F5F8] active:scale-95">
      <ChevronLeft size={20} />
    </button>
    <h1 className="py-2 text-[15px] font-bold">{title}</h1>
  </header>;
}

export function GuestProfile({ name, cards, scores, onOpenPost, following, onToggleFollow, onMessage }: {
  name: string; cards: FeedCard[]; scores: GuestQuizScore[]; onOpenPost: (id: string) => void;
  following: boolean; onToggleFollow: () => void; onMessage: () => void;
}) {
  const [tab, setTab] = useState<'scores' | 'posts' | 'comments'>(scores.length ? 'scores' : 'posts');
  const posts = cards.filter(card => card.author === name);
  const comments = cards.flatMap(card => card.comments.flatMap(root =>
    [root, ...(root.replies ?? [])].filter(message => message.author === name).map(message => ({ card, message }))
  ));
  const entries = tab === 'posts'
    ? posts.map(card => ({ key: card.id, id: card.id, title: card.title, note: card.story }))
    : comments.map(({ card, message }) => ({ key: message.id, id: card.id, title: message.content, note: card.title }));
  const badge = cards.flatMap(card => card.comments).find(comment => comment.author === name)?.badge;
  const [rank, savings] = badge?.split(' · ') ?? [];
  const categories = [...new Set([...posts, ...comments.map(({ card }) => card)].map(card => card.category))];
  const likes = comments.reduce((sum, { message }) => sum + message.likes, 0);

  return (
    <>
    <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar bg-[#F5F5F7] pb-[calc(var(--dock-height)+2rem+env(safe-area-inset-bottom))]">
      <div className="space-y-6 px-5 pt-4">
        <ProfileSummary name={name} title={rank} passiveAvatar stats={[
          { label: '发布', value: posts.length },
          { label: '评论', value: comments.length },
          { label: '评论获赞', value: likes },
        ]} />

        {categories.length > 0 && (
          <div className="space-y-4 rounded-[24px] bg-white p-5 shadow-[0_8px_24px_rgba(17,19,24,0.03)]">
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <h3 className="font-display text-[15px] font-extrabold text-[#0D0E12]">参与品类</h3>
              {savings && <span className="font-display text-[14px] font-bold text-[#4B50C9] tabular-nums">{savings}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map(category => <span key={category} className="rounded-full bg-[#F5F5F7] px-3 py-1 text-[12px] font-medium text-[#646A78]">{category}</span>)}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(['scores', 'posts', 'comments'] as const).map(key => (
            <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}
              className={`shrink-0 rounded-full px-3 py-1.5 font-display text-[13px] font-semibold transition-colors ${tab === key ? 'bg-[#0D0E12] text-white' : 'lumo-glass-pill text-[#646A78]'}`}>
              {key === 'scores' ? `答题成绩 ${scores.length}` : key === 'posts' ? `发布 ${posts.length}` : `评论 ${comments.length}`}
            </button>
          ))}
        </div>
        {tab === 'scores' ? (
          scores.length ? <div className="grid grid-cols-2 gap-3.5 pb-2">
            {scores.map(score => (
              <article key={score.id} className="flex min-h-[136px] flex-col justify-between gap-2 rounded-[24px] bg-linear-to-br from-white to-[#EEF0FF] p-5 text-[#0D0E12] ring-1 ring-white shadow-[0_8px_22px_rgba(17,19,24,0.04)]">
                <h3 className="font-display text-[14px] font-bold">{score.title}</h3>
                <div>
                  <p className="font-display text-[28px] font-black leading-none tabular-nums">{score.points} <span className="text-[12px] font-bold">PTS</span></p>
                  <p className="mt-1.5 text-[12px] text-[#646A78]">{score.rankTitle}</p>
                </div>
              </article>
            ))}
          </div> : <p className="py-5 text-center text-sm text-[#646A78]">暂无答题成绩</p>
        ) : entries.length ? <div className="space-y-2.5 pb-2">
          {entries.map(entry => (
            <button key={entry.key} onClick={() => onOpenPost(entry.id)}
              className="flex w-full items-center justify-between gap-3 rounded-[18px] border border-[#EAECEF] bg-white p-3.5 text-left active:scale-[0.99]">
              <div className="min-w-0 flex-1">
                <div className="line-clamp-2 text-[14px] font-semibold text-[#111318]">{entry.title}</div>
                <div className="mt-0.5 truncate text-[12px] text-[#646A78]">{entry.note}</div>
              </div>
              <ChevronRight size={16} className="shrink-0 text-[#8E94A4]" />
            </button>
          ))}
        </div> : <p className="py-5 text-center text-sm text-[#646A78]">{tab === 'posts' ? '还没有发布帖子' : '还没有发表评论'}</p>}
      </div>
    </div>
    <div role="group" aria-label="主页操作" className="pointer-events-none absolute inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] flex gap-3 font-display text-[15px] font-bold">
      <button type="button" onClick={onMessage}
        className="lumo-dock-glass pointer-events-auto flex h-(--dock-height) flex-1 items-center justify-center gap-2 rounded-full text-[#0D0E12] transition-transform active:scale-95">
        <MessageCircle aria-hidden="true" size={19} /> 发消息
      </button>
      <button type="button" aria-pressed={following} onClick={onToggleFollow}
        className={`pointer-events-auto flex h-(--dock-height) flex-1 items-center justify-center gap-2 rounded-full transition-transform active:scale-95 ${following ? 'lumo-dock-glass text-[#646A78]' : 'border-2 border-white/85 bg-[#0D0E12] text-white shadow-[0_12px_28px_rgba(13,14,18,0.22)]'}`}>
        {following ? <UserCheck aria-hidden="true" size={19} /> : <UserPlus aria-hidden="true" size={19} />}
        {following ? '已关注' : '关注'}
      </button>
    </div>
    </>
  );
}
