export const HOME_FEED_START_SLOT_ID = 'slot-audit-today';

export function placeFeedInsertions<Slot extends { id: string }>(
  baseSlots: readonly Slot[],
  insertions: readonly { slot: Slot; afterId: string }[],
): Slot[] {
  const slotsByAnchor = new Map<string, Slot[]>();
  for (const { slot, afterId } of insertions) {
    const siblings = slotsByAnchor.get(afterId);
    if (siblings) siblings.push(slot);
    else slotsByAnchor.set(afterId, [slot]);
  }

  const ordered: Slot[] = [];
  const placed = new Set<string>();
  const append = (slot: Slot) => {
    if (placed.has(slot.id)) return;
    placed.add(slot.id);
    ordered.push(slot);
    slotsByAnchor.get(slot.id)?.forEach(append);
  };

  baseSlots.forEach(append);
  // Keep posts visible if their saved anchor is no longer in the feed.
  insertions.forEach(({ slot }) => append(slot));
  return ordered;
}
