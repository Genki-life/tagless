import React, { useEffect, useRef, useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';

export type PublishChoice = 'wish' | 'pk' | 'receipt' | 'party';

interface PublishArcPickerProps {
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

export const PublishArcPicker: React.FC<PublishArcPickerProps> = ({ onClose, onSelect }) => {
  const [scrollPos, setScrollPos] = useState(0);
  const [entered, setEntered] = useState(false);
  const [pressedId, setPressedId] = useState<PublishChoice | null>(null);

  // 60fps spring physics refs
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const lastDragEndRef = useRef(0);
  const startYRef = useRef(0);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const snapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (!draggingRef.current) {
        const diff = targetRef.current - posRef.current;
        velRef.current = velRef.current * 0.78 + diff * 0.17;
        if (Math.abs(diff) < 0.002 && Math.abs(velRef.current) < 0.002) {
          posRef.current = targetRef.current;
          velRef.current = 0;
        } else {
          posRef.current += velRef.current;
        }
        setScrollPos(posRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Monumental full-screen sweeping arc matching reference proportions:
  // Larger R=455 with tighter 15.8° step => ~125px center-to-center for 104px circles (~20px tight rhythmic gap!)
  const R = 455;
  const cx = 477;
  const cy = 422;
  const angleStepDeg = 15.8;

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    draggingRef.current = true;
    movedRef.current = false;
    startYRef.current = e.clientY;
    lastYRef.current = e.clientY;
    lastTimeRef.current = performance.now();
    velRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const totalDy = Math.abs(e.clientY - startYRef.current);
    if (totalDy > 6 && !movedRef.current) {
      movedRef.current = true;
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
    // Natural drag direction: dragging finger UP moves next items up into center
    const deltaItems = -dy / 108;
    posRef.current = posRef.current + deltaItems;
    targetRef.current = posRef.current;
    velRef.current = (deltaItems / dt) * 16;
    lastYRef.current = e.clientY;
    lastTimeRef.current = now;
    setScrollPos(posRef.current);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (movedRef.current) {
      lastDragEndRef.current = performance.now();
      const projected = posRef.current + velRef.current * 4.5;
      targetRef.current = Math.round(projected);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    lastDragEndRef.current = performance.now();
    const deltaItems = e.deltaY / 160;
    posRef.current = posRef.current + deltaItems;
    targetRef.current = posRef.current;
    setScrollPos(posRef.current);
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      targetRef.current = Math.round(posRef.current);
    }, 110);
  };

  const handleItemClick = (e: React.MouseEvent, slotIdx: number, id: PublishChoice) => {
    e.stopPropagation();
    if (movedRef.current || performance.now() - lastDragEndRef.current < 320) {
      return;
    }

    const isCenterFocused = Math.abs(slotIdx - posRef.current) < 0.22 && Math.abs(velRef.current) < 0.04;
    if (!isCenterFocused) {
      velRef.current = 0;
      targetRef.current = slotIdx;
      return;
    }

    if (pressedId) return;
    setPressedId(id);
    window.setTimeout(() => {
      onSelect(id);
    }, 160);
  };

  // Virtual infinite window around current scrollPos (4 above, center, 4 below to fill full height edge-to-edge)
  const baseSlot = Math.round(scrollPos);
  const visibleSlots = [
    baseSlot - 4,
    baseSlot - 3,
    baseSlot - 2,
    baseSlot - 1,
    baseSlot,
    baseSlot + 1,
    baseSlot + 2,
    baseSlot + 3,
    baseSlot + 4,
  ];
  const N = OPTIONS.length;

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
        viewBox="0 0 390 844"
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
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="url(#fullArcFade)" strokeWidth="1.2" />
      </svg>

      {/* Infinite Circular Sweeping Arc Items (Active item centered vertically at y = 50%!) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: entered ? 1 : 0,
          transform: entered ? 'scale(1)' : 'scale(0.94)',
          transition: 'opacity 280ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {visibleSlots.map((slotIdx) => {
          const opt = OPTIONS[((slotIdx % N) + N) % N];
          const delta = slotIdx - scrollPos; // 0 = vertical center horizontal! <0 = above, >0 = below
          const absDelta = Math.abs(delta);
          const angleDeg = delta * angleStepDeg;
          const angleRad = (angleDeg * Math.PI) / 180;

          if (absDelta > 3.6) return null;

          // Point on the convex-left arc (angle=0 is at x = cx - R = 22, y = cy = 422)
          const dotX = cx - R * Math.cos(angleRad);
          const dotY = cy + R * Math.sin(angleRad);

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
                  top: `${dotY.toFixed(1)}px`,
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
                  top: `${dotY.toFixed(1)}px`,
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
