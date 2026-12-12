import type { CommentItem } from '../types';

export function commentCount(comments: CommentItem[]) {
  return comments.reduce((total, comment) => total + 1 + (comment.replies?.length ?? 0), 0);
}
