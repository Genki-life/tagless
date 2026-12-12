import type { CommentItem, FeedCard } from '../types';

export function commentCount(comments: CommentItem[]) {
  return comments.reduce((total, comment) => total + 1 + (comment.replies?.length ?? 0), 0);
}

export function initialCollapsedThreads(cards: FeedCard[]) {
  const byCard = new Map<string, Set<string>>();
  for (const card of cards) {
    const collapsed = card.comments.filter(comment => (comment.replies?.length ?? 0) > 1);
    if (collapsed.length) byCard.set(card.id, new Set(collapsed.map(comment => comment.id)));
  }
  return byCard;
}
