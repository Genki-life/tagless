import { useId, type ReactNode } from 'react';
import type { CommentItem, CommentMessage, CommentReplyTarget } from '../types';
import { UserAvatar } from './UserAvatar';

interface CommentThreadProps {
  comment: CommentItem;
  expanded: boolean;
  onToggle: () => void;
  onReply: (target: CommentReplyTarget) => void;
  onLike: (rootId: string, replyId?: string) => void;
}

function CommentRow({ message, reply, onReply, onLike, children, addressedTo, badge, detail }: {
  message: CommentMessage;
  reply?: boolean;
  addressedTo?: string;
  badge?: string;
  detail?: ReactNode;
  onReply: () => void;
  onLike: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <UserAvatar alt="" seed={message.author || message.avatarChar}
        className={reply ? 'comment-reply-avatar' : 'comment-avatar'} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="detail-label [--detail-label-base:13px] font-semibold text-[#727783] wrap-anywhere">{message.author}</span>
          {badge && <span className="detail-label text-[#797F8B] wrap-anywhere">{badge}</span>}
        </div>
        <p className="mt-0.5 detail-body whitespace-pre-wrap wrap-anywhere leading-[1.6] text-[#1D2029]">
          {addressedTo && <span className="text-[#62677A]">回复 @{addressedTo}：</span>}{message.content}
        </p>
        {detail}
        <div className="flex flex-wrap items-center gap-x-3 detail-label [--detail-label-base:12px] text-[#797F8B]">
          <span>{message.time} · {message.location || '地点未提供'}</span>
          <button onClick={onReply} aria-label={`回复 ${message.author}`} className="min-h-8 font-semibold">回复</button>
          <button onClick={onLike} aria-label={`点赞 ${message.author}的${reply ? '回复' : '评论'}`} aria-pressed={Boolean(message.liked)}
            className="ml-auto inline-flex min-h-8 min-w-10 items-center justify-end gap-1.5 tabular-nums aria-pressed:text-[#D94F78]">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill={message.liked ? 'currentColor' : 'none'}>
              <path d="M12 20.1c-1.6-1.3-8.5-5.5-8.5-11.1 0-2.9 2-4.8 4.5-4.8 1.9 0 3.2.9 4 2.4.9-1.5 2.2-2.4 4.1-2.4 2.6 0 4.4 2.1 4.4 4.8 0 5.2-6.3 9.6-8.5 11.1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg>
            {message.likes}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CommentThread({ comment, expanded, onToggle, onReply, onLike }: CommentThreadProps) {
  const listId = useId();
  const replies = comment.replies ?? [];
  function replyTo(message: CommentMessage) {
    onReply({ rootId: comment.id, messageId: message.id, author: message.author });
  }
  return (
    <article className="py-3">
      <CommentRow message={comment} badge={comment.badge} onLike={() => onLike(comment.id)} onReply={() => replyTo(comment)}
        detail={comment.dupeName && <div className="mt-1 text-[13px] text-[#62677A]">
          平替 · {comment.dupeName}{comment.dupePrice != null && ` · ¥${comment.dupePrice}`}
        </div>}>
        <div id={listId} hidden={!expanded} className="space-y-2">
          {replies.map(reply => (
            <CommentRow key={reply.id} message={reply} reply
              addressedTo={reply.replyToId !== comment.id ? reply.replyToAuthor : undefined}
              onLike={() => onLike(comment.id, reply.id)} onReply={() => replyTo(reply)} />
          ))}
        </div>
        {replies.length > 1 && (
          <button aria-expanded={expanded} aria-controls={listId} onClick={onToggle}
            className="flex min-h-8 items-center gap-1.5 text-[12px] font-semibold text-[#727783]">
            <span aria-hidden="true" className="mr-1 h-px w-5 bg-[#D6D8DF]" />
            {expanded ? '收起' : `展开${replies.length}条回复`}
            <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12" className={expanded ? 'rotate-180' : ''}>
              <path d="m2.1 4.4 3.9 3.5 3.9-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </CommentRow>
    </article>
  );
}
