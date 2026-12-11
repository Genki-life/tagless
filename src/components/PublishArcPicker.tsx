import React, { useEffect, useRef, useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';

export type PublishChoice = 'wish' | 'pk' | 'receipt' | 'party';

interface PublishArcPickerProps {
  initialChoice: PublishChoice;
  animateOnOpen: boolean;
  onClose: () => void;
  onSelect: (choice: PublishChoice) => void;
}

interface ArcOption {
  id: PublishChoice;
  title: string;
  sub: string;
  accentBg: string;
  accentText: string;
  subColor: string;
  imageUrl: string;
}

const OPTIONS: ArcOption[] = [
  {
    id: 'wish',
    title: '求拆 / 准',
    sub: '单品贴纸 · 3秒决策',
    accentBg: '#FDF2F5',
    accentText: '#E53E70',
    subColor: '#E53E70',
    imageUrl: './stickers/pub-wish.png',
  },
  {
    id: 'pk',
    title: '选哪个 PK',
    sub: 'A / B 双品对比',
    accentBg: '#EFFAF5',
    accentText: '#34A873',
    subColor: '#1E7A50',
    imageUrl: './stickers/pub-pk.png',
  },
  {
    id: 'receipt',
    title: '离谱旧账单',
    sub: '热敏小票 · 晒踩坑',
    accentBg: '#FFF8EB',
    accentText: '#F59E0B',
    subColor: '#B56708',
    imageUrl: './stickers/pub-receipt.png',
  },
  {
    id: 'party',
    title: '拔草炸弹房',
    sub: '4位房号 · 群聊接龙',
    accentBg: '#F0F4FF',
    accentText: '#5358D6',
    subColor: '#4B50C9',
    imageUrl: './stickers/pub-party.png',
  },
];

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export const PublishArcPicker: React.FC<PublishArcPickerProps> = ({ initialChoice, animateOnOpen, onClose, onSelect }) => {
  const [scrollPos, setScrollPos] = useState(() => OPTIONS.findIndex((option) => option.id === initialChoice));
  const [entered, setEntered] = useState(!animateOnOpen);
  const [pressedId, setPressedId] = useState<PublishChoice | null>(null);

  const posRef = useRef(scrollPos);
  const snapRef = useRef<{ frame: number; target: number } | null>(null);
  const dragVelocityRef = useRef(0);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const lastDragEndRef = useRef(0);
  const startYRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const snapTimerRef = useRef<number | null>(null);
  const selectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!animateOnOpen) return;
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, [animateOnOpen]);

  useEffect(() => () => {
    if (snapRef.current) cancelAnimationFrame(snapRef.current.frame);
    if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    if (selectTimerRef.current !== null) window.clearTimeout(selectTimerRef.current);
  }, []);

  // Monumental full-screen sweeping arc matching reference proportions:
  // Larger R=455 with tighter 15.8° step => ~125px center-to-center for 104px circles (~20px tight rhythmic gap!)
  const R = 455;
  const cx = 477;
  const angleStepDeg = 15.8;

  const maxIdx = OPTIONS.length - 1;

  const updatePosition = (position: number) => {
    posRef.current = clamp(position, 0, maxIdx);
    setScrollPos(posRef.current);
  };

  const cancelSnap = () => {
    if (snapRef.current) cancelAnimationFrame(snapRef.current.frame);
    snapRef.current = null;
    if (snapTimerRef.current !== null) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = null;
  };

  const snapTo = (index: number) => {
    const target = clamp(Math.round(index), 0, maxIdx);
    if (snapRef.current?.target === target) return;
    cancelSnap();
    const start = posRef.current;
    if (start === target) return;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = clamp((now - startTime) / 260, 0, 1);
      updatePosition(lerp(start, target, 1 - (1 - progress) ** 3));
      snapRef.current = progress < 1 ? { frame: requestAnimationFrame(tick), target } : null;
    };
    snapRef.current = { frame: requestAnimationFrame(tick), target };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    draggingRef.current = true;
    movedRef.current = false;
    startYRef.current = e.clientY;
    lastYRef.current = e.clientY;
    lastTimeRef.current = performance.now();
    dragVelocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const totalDy = Math.abs(e.clientY - startYRef.current);
    if (totalDy > 6 && !movedRef.current) {
      movedRef.current = true;
      cancelSnap();
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    if (!movedRef.current) return;
    const dy = e.clientY - lastYRef.current;
    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    const previous = posRef.current;
    updatePosition(previous - dy / 108);
    dragVelocityRef.current = ((posRef.current - previous) / dt) * 16;
    lastYRef.current = e.clientY;
    lastTimeRef.current = now;
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (movedRef.current) {
      lastDragEndRef.current = performance.now();
      snapTo(posRef.current + dragVelocityRef.current * 4.5);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    lastDragEndRef.current = performance.now();
    cancelSnap();
    updatePosition(posRef.current + e.deltaY / 160);
    snapTimerRef.current = window.setTimeout(() => {
      snapTimerRef.current = null;
      snapTo(posRef.current);
    }, 110);
  };

  const handleItemClick = (e: React.MouseEvent, slotIdx: number, id: PublishChoice) => {
    e.stopPropagation();
    if (movedRef.current || performance.now() - lastDragEndRef.current < 320) {
      return;
    }

    const isCenterFocused = Math.abs(slotIdx - posRef.current) < 0.22 && snapRef.current === null;
    if (!isCenterFocused) {
      snapTo(slotIdx);
      return;
    }

    if (pressedId) return;
    setPressedId(id);
    selectTimerRef.current = window.setTimeout(() => {
      onSelect(id);
    }, 160);
  };

  // Non-looping bounded list: render strictly the 4 unique options (0..3) without repetition
  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="absolute inset-0 z-50 overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing"
    >
      {/* Full-Screen Airy Frosted Blur Overlay (Higher transparency so home card softly glows through!) */}
      <div
        style={{ opacity: entered ? 1 : 0 }}
        className="absolute inset-0 bg-[#F7F7FA]/54 backdrop-blur-[14px] transition-opacity duration-300"
      />

      {/* Full-Height Hairline Sweeping Arc Track SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: entered ? 1 : 0, transition: 'opacity 320ms ease' }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fullArcFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D0E12" stopOpacity="0" />
            <stop offset="22%" stopColor="#0D0E12" stopOpacity="0.14" />
            <stop offset="50%" stopColor="#0D0E12" stopOpacity="0.2" />
            <stop offset="78%" stopColor="#0D0E12" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0D0E12" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx={cx} cy="50%" r={R} fill="none" stroke="url(#fullArcFade)" strokeWidth="1.2" />
      </svg>

      {/* Bounded 4-Item Sweeping Arc (Active item centered vertically at y = 50%, zero duplicates!) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: entered ? 1 : 0,
          transform: entered ? 'scale(1)' : 'scale(0.94)',
          transition: 'opacity 280ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {OPTIONS.map((opt, slotIdx) => {
          const delta = slotIdx - scrollPos; // 0 = vertical center horizontal! <0 = above, >0 = below
          const absDelta = Math.abs(delta);
          const angleDeg = delta * angleStepDeg;
          const angleRad = (angleDeg * Math.PI) / 180;

          if (absDelta > 3.6) return null;

          // Use the same vertical midpoint as the arc and the close button.
          const dotX = cx - R * Math.cos(angleRad);
          const top = `calc(50% + ${(R * Math.sin(angleRad)).toFixed(1)}px)`;

          const rawFocus = clamp(1 - absDelta / 0.7, 0, 1);
          const focus = rawFocus * rawFocus * (3 - 2 * rawFocus);
          const edgeOpacity = clamp(1 - Math.max(0, absDelta - 2.15) / 1.4, 0, 1);

          // Gentle arc tangent tilt (center is 0deg horizontal)
          const itemTiltDeg = -angleDeg * 0.82;
          const isThisPressed = pressedId === opt.id && focus > 0.7;

          return (
            <React.Fragment key={slotIdx}>
              {/* Track Dot directly on the sweeping arc */}
              <span
                style={{
                  left: `${dotX.toFixed(1)}px`,
                  top,
                  transform: `translate(-50%, -50%) scale(${lerp(0.55, 1.3, focus).toFixed(3)})`,
                  backgroundColor: focus > 0.5 ? opt.accentText : 'rgba(13, 14, 18, 0.28)',
                  boxShadow: focus > 0.4 ? `0 0 0 ${(focus * 5).toFixed(1)}px ${opt.accentBg}` : 'none',
                  opacity: edgeOpacity,
                }}
                className="absolute w-2.5 h-2.5 rounded-full pointer-events-none z-10"
              />

              {/* Option Row: Monumental 104px 3D Circular Icon Overlapping a Sleek 78px White Pill */}
              <div
                onClick={(e) => handleItemClick(e, slotIdx, opt.id)}
                style={{
                  left: `${(dotX + 12).toFixed(1)}px`,
                  top,
                  transformOrigin: 'left center',
                  transform: `translateY(-50%) rotate(${itemTiltDeg.toFixed(2)}deg) scale(${(
                    isThisPressed ? 0.95 : lerp(0.92, 1, focus)
                  ).toFixed(3)})`,
                  opacity: edgeOpacity * lerp(0.76, 1, focus),
                  zIndex: 10 + Math.round(focus * 20),
                }}
                className="absolute pointer-events-auto cursor-pointer flex items-center"
              >
                {/* Monumental 104px 3D Circular Icon (Visibly overflows above & below the 78px white pill!) */}
                <div
                  style={{
                    backgroundColor: opt.accentBg,
                    boxShadow:
                      focus > 0.45
                        ? '0 16px 32px rgba(17, 19, 24, 0.16)'
                        : '0 8px 18px rgba(17, 19, 24, 0.08)',
                  }}
                  className="relative z-20 w-[104px] h-[104px] rounded-full ring-[3px] ring-white/95 overflow-hidden flex items-center justify-center shrink-0 transition-shadow duration-200"
                >
                  <img
                    src={opt.imageUrl}
                    alt={opt.title}
                    style={{
                      filter: focus > 0.45 ? 'none' : 'grayscale(58%) saturate(0.75)',
                      transition: 'filter 220ms ease',
                    }}
                    className="w-full h-full object-cover scale-[1.06] pointer-events-none"
                  />
                </div>

                {/* Bold Sleek 78px White Text Pill Tucked Seamlessly Behind the Right Edge of the Circle */}
                <div
                  style={{
                    backgroundColor: isThisPressed
                      ? '#FFF3C4'
                      : focus > 0.5
                      ? 'rgba(255, 255, 255, 0.96)'
                      : 'rgba(255, 255, 255, 0)',
                    boxShadow: isThisPressed
                      ? '0 0 0 5px rgba(245, 158, 11, 0.28), 0 14px 32px rgba(17,19,24,0.12)'
                      : focus > 0.5
                      ? '0 16px 36px rgba(17, 19, 24, 0.11), inset 0 1px 0 rgba(255,255,255,1)'
                      : 'none',
                  }}
                  className="relative z-10 -ml-10 h-[78px] pl-13 pr-3.5 rounded-full flex items-center gap-2 whitespace-nowrap transition-[background-color,box-shadow] duration-150"
                >
                  <div className="flex flex-col text-left leading-tight">
                    <span className="font-display text-[17.5px] font-extrabold tracking-[-0.02em] text-[#0D0E12]">
                      {opt.title}
                    </span>
                    <span
                      style={{ color: focus > 0.5 ? opt.subColor : '#646A78' }}
                      className="text-[12px] font-semibold mt-1"
                    >
                      {opt.sub}
                    </span>
                  </div>

                  {focus > 0.65 && (
                    <span
                      style={{ color: opt.accentText }}
                      className="w-6 h-6 flex items-center justify-center ml-0.5 shrink-0 opacity-85"
                    >
                      <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2} />
                    </span>
                  )}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Enlarged Close '×' Button Placed at Middle-Right (54x54) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="关闭发布选择器"
        className="absolute right-3.5 top-1/2 -translate-y-1/2 w-[54px] h-[54px] rounded-full bg-[#0D0E12] text-white border-2 border-white/95 shadow-[0_12px_28px_rgba(13,14,18,0.22)] flex items-center justify-center z-40 active:scale-92 transition-transform"
      >
        <Plus
          className={`w-6 h-6 transition-transform duration-300 ${entered ? 'rotate-45' : 'rotate-0'}`}
          strokeWidth={2.5}
        />
      </button>
    </div>
  );
};
