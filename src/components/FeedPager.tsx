import { useLayoutEffect, useRef, type ComponentPropsWithoutRef, type RefObject } from 'react';

const snapTolerance = 1;
const fadeDistance = 16;

export function feedCardTop(pager: HTMLElement, index: number) {
  const first = pager.firstElementChild as HTMLElement | null;
  const card = pager.children[index] as HTMLElement | undefined;
  return first && card ? card.offsetTop - first.offsetTop : 0;
}

// Measure across the stack so fractional CSS pixels don't accumulate on later cards.
function cardStep(pager: HTMLElement) {
  const last = pager.childElementCount - 1;
  return last > 0 ? feedCardTop(pager, last) / last : 0;
}

export function visibleFeedIndex(pager: HTMLElement) {
  const step = cardStep(pager);
  return step ? Math.max(0, Math.min(pager.childElementCount - 1, Math.round(pager.scrollTop / step))) : 0;
}

type Props = ComponentPropsWithoutRef<'div'> & { scrollerRef?: RefObject<HTMLDivElement> };

export function FeedPager({ scrollerRef, className = '', ...props }: Props) {
  const localRef = useRef<HTMLDivElement>(null);
  const ref = scrollerRef ?? localRef;

  useLayoutEffect(() => {
    const pager = ref.current!;
    let visible = new Set<HTMLElement>();
    let previousTop = pager.scrollTop;
    let settledCard: Element | null = null;
    function beginDrag() {
      settledCard = null;
    }
    function update() {
      const current = visibleFeedIndex(pager);
      const top = pager.scrollTop;
      const snapTop = feedCardTop(pager, current);
      const delta = top - snapTop;
      const cardAtSnap = pager.children[current];
      if (settledCard !== cardAtSnap) settledCard = null;
      if (previousTop < snapTop - snapTolerance && delta >= -snapTolerance) settledCard = cardAtSnap;
      previousTop = top;
      const next = new Set<HTMLElement>();
      // After a forward snap, a small inertial recoil must not reveal the card we just hid.
      // A fresh drag reveals it immediately; sustained reverse scrolling fades it back in.
      const revealStart = snapTolerance + (settledCard && delta < 0 ? fadeDistance : 0);
      const neighborOpacity = Math.min(1, Math.max(0, (Math.abs(delta) - revealStart) / fadeDistance));
      if (delta < 0 && neighborOpacity === 1) settledCard = null;
      for (const [index, opacity] of [[current, 1], [current + Math.sign(delta), neighborOpacity]]) {
        const card = pager.children[index] as HTMLElement | undefined;
        if (!card || !opacity) continue;
        card.style.opacity = String(opacity);
        card.style.visibility = 'inherit';
        next.add(card);
      }
      for (const card of visible) {
        if (!next.has(card)) {
          card.style.removeProperty('opacity');
          card.style.removeProperty('visibility');
        }
      }
      visible = next;
    }
    update();
    const resize = new ResizeObserver(update);
    resize.observe(pager);
    const items = new MutationObserver(update);
    items.observe(pager, { childList: true });
    pager.addEventListener('pointerdown', beginDrag, { passive: true });
    pager.addEventListener('scroll', update, { passive: true });
    return () => {
      resize.disconnect();
      items.disconnect();
      pager.removeEventListener('pointerdown', beginDrag);
      pager.removeEventListener('scroll', update);
    };
  }, [ref]);

  return <div {...props} ref={ref} className={`feed-pager no-scrollbar ${className}`} />;
}
