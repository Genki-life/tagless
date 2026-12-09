import React, { useEffect, useRef, useState } from 'react';
import { Plus, Scissors, Scale, Receipt, Flame, ArrowRight, type LucideIcon } from 'lucide-react';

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
  Icon: LucideIcon;
}

const OPTIONS: ArcOption[] = [
  { id: 'wish', title: '求拆 / 准', sub: '单品贴纸决策', accentBg: '#FBE2EB', accentText: '#E75C86', Icon: Scissors },
  { id: 'pk', title: '选哪个 PK', sub: 'A/B 双品对比', accentBg: '#DCF3E6', accentText: '#3A8B65', Icon: Scale },
  { id: 'receipt', title: '离谱旧账单', sub: '小票晒踩坑', accentBg: '#FCEEC8', accentText: '#C48414', Icon: Receipt },
  { id: 'party', title: '拔草炸弹房', sub: '群聊接龙局', accentBg: '#E3E6FC', accentText: '#5459D6', Icon: Flame },
];

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export const PublishArcPicker: React.FC<PublishArcPickerProps> = ({ onClose, onSelect }) => {
  const containerRef = useRef<HTMLDivElement>(null);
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

  // Quarter-fan geometry anchored strictly to the bottom-right '+' button center
  // '+' button is at right: 16px, bottom: 16px, size: 54x54 => center is (right: 43px, bottom: 43px)
  const fanRadius = 82; // inner track arc radius around '+' center
  const angleStepDeg = 29; // generous spacing for larger icon + subtitle pills inside 1/4 quadrant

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
    const deltaItems = dy / 68;
    // Unbounded continuous scroll for infinite circular looping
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
      const projected = posRef.current + velRef.current * 4;
      targetRef.current = Math.round(projected);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    lastDragEndRef.current = performance.now();
    const deltaItems = e.deltaY / 140;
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

    const isHorizontalFocused = Math.abs(slotIdx - posRef.current) < 0.22 && Math.abs(velRef.current) < 0.04;
    if (!isHorizontalFocused) {
      velRef.current = 0;
      targetRef.current = slotIdx;
      return;
    }

    if (pressedId) return;
    setPressedId(id);
    window.setTimeout(() => {
      onSelect(id);
    }, 170);
  };

  // Virtual infinite window around current scrollPos so options loop seamlessly without ever hitting a wall
  const baseSlot = Math.floor(scrollPos);
  const visibleSlots = [baseSlot - 1, baseSlot, baseSlot + 1, baseSlot + 2, baseSlot + 3, baseSlot + 4];
  const N = OPTIONS.length;

  const handleBackdropClick = () => {
    if (movedRef.current || performance.now() - lastDragEndRef.current < 320) {
      return;
    }
    onClose();
  };

  return (
    <div
      ref={containerRef}
      onClick={handleBackdropClick}
      onWheel={handleWheel}
      className="absolute inset-0 z-50 overflow-hidden select-none"
    >
      {/* Subtle low-opacity frosted mist blooming from bottom-right '+' (harmonized with bright Lumo home) */}
      <div
        style={{
          background:
            'radial-gradient(circle 340px at calc(100% - 43px) calc(100% - 43px), rgba(17, 19, 24, 0.56) 0%, rgba(17, 19, 24, 0.28) 55%, rgba(246, 246, 249, 0.06) 100%)',
          opacity: entered ? 1 : 0,
        }}
        className="absolute inset-0 backdrop-blur-[4px] transition-opacity duration-300"
      />

      {/* Interactive 1/4 Fan Drag Zone anchored to bottom-right quadrant — clicks inside gaps never close! */}
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute right-0 bottom-0 w-[330px] h-[340px] touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Delicate 1/4 Circle SVG Track centered at the '+' button (right: 43, bottom: 43) */}
        <svg
          width="330"
          height="340"
          viewBox="0 0 330 340"
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: entered ? 1 : 0, transition: 'opacity 300ms ease' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="quarterArcGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Quarter arc from due-left (cx - R, cy) up to due-top (cx, cy - R) */}
          <path
            d={`M ${330 - 43 - fanRadius} ${340 - 43} A ${fanRadius} ${fanRadius} 0 0 1 ${330 - 43} ${340 - 43 - fanRadius}`}
            fill="none"
            stroke="url(#quarterArcGrad)"
            strokeWidth="1.25"
          />
        </svg>

        {/* Infinite Circular 1/4 Fan Options rotating around '+' center */}
        {visibleSlots.map((slotIdx) => {
          const opt = OPTIONS[((slotIdx % N) + N) % N];
          const delta = slotIdx - scrollPos; // 0 = horizontal (level with page!), >0 fans upward into 1/4 quadrant
          const absDelta = Math.abs(delta);
          const angleDeg = delta * angleStepDeg;

          const visible = angleDeg >= -24 && angleDeg <= 102;
          if (!visible) return null;

          const rawFocus = clamp(1 - absDelta / 0.65, 0, 1);
          const focus = rawFocus * rawFocus * (3 - 2 * rawFocus);
          const edgeOpacity =
            angleDeg < -6
              ? clamp(1 - Math.abs(angleDeg + 6) / 18, 0, 1)
              : angleDeg > 78
              ? clamp(1 - (angleDeg - 78) / 24, 0, 1)
              : 1;

          const Icon = opt.Icon;
          const dotScale = lerp(0.55, 1.15, focus);
          const isThisPressed = pressedId === opt.id && focus > 0.7;

          return (
            <div
              key={slotIdx}
              onClick={(e) => handleItemClick(e, slotIdx, opt.id)}
              style={{
                right: '43px',
                bottom: '43px',
                transformOrigin: 'right center',
                transform: `translateY(50%) rotate(${(entered ? angleDeg : 0).toFixed(2)}deg)`,
                opacity: entered ? edgeOpacity : 0,
                zIndex: 10 + Math.round(focus * 20),
                transition: draggingRef.current ? 'none' : 'opacity 220ms ease',
              }}
              className="absolute flex items-center flex-row-reverse pointer-events-auto cursor-pointer"
            >
              {/* Spacer from '+' center out to the arc radius */}
              <div style={{ width: `${fanRadius}px` }} className="shrink-0 pointer-events-none" />

              {/* Glowing dot right on the 1/4 arc */}
              <span
                style={{
                  transform: `scale(${dotScale.toFixed(3)})`,
                  backgroundColor: focus > 0.5 ? '#F59E3F' : 'rgba(255,255,255,0.45)',
                  boxShadow: focus > 0.25 ? `0 0 0 ${(focus * 5).toFixed(1)}px rgba(245,158,63,0.32)` : 'none',
                }}
                className="w-2.5 h-2.5 rounded-full shrink-0 -mx-1 pointer-events-none"
              />

              {/* Horizontal-at-0deg Option Pill extending outward to the left of the arc */}
              <div
                style={{
                  backgroundColor:
                    isThisPressed
                      ? '#FFD21E'
                      : focus > 0.5
                      ? 'rgba(255, 255, 255, 0.96)'
                      : 'rgba(255, 255, 255, 0.12)',
                  borderColor:
                    isThisPressed
                      ? '#FFD21E'
                      : focus > 0.5
                      ? 'rgba(255,255,255,1)'
                      : 'rgba(255,255,255,0.18)',
                  transform: `scale(${(isThisPressed ? 0.93 : lerp(0.86, 1, focus)).toFixed(3)})`,
                  transformOrigin: 'right center',
                  boxShadow:
                    isThisPressed
                      ? '0 0 0 6px rgba(255, 210, 30, 0.35), 0 12px 28px rgba(0,0,0,0.28)'
                      : '0 12px 30px rgba(0,0,0,0.24)',
                }}
                className="mr-3 h-[58px] pl-2 pr-3.5 rounded-full border backdrop-blur-xl flex items-center gap-2.5 whitespace-nowrap transition-[transform,background-color,box-shadow] duration-150"
              >
                <div
                  style={{ backgroundColor: opt.accentBg, color: opt.accentText }}
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-xs"
                >
                  <Icon className="w-5 h-5" strokeWidth={2.2} />
                </div>

                <div className="flex flex-col text-left leading-tight">
                  <span
                    style={{
                      color: focus > 0.5 ? '#111318' : 'rgba(255,255,255,0.94)',
                    }}
                    className="text-[14px] font-semibold tracking-[-0.01em]"
                  >
                    {opt.title}
                  </span>
                  <span
                    style={{
                      color: focus > 0.5 ? '#F59E3F' : 'rgba(255,255,255,0.6)',
                    }}
                    className="text-[11px] font-medium mt-0.5"
                  >
                    {opt.sub}
                  </span>
                </div>

                {focus > 0.65 && (
                  <span className="w-6 h-6 rounded-full bg-[#111318] text-white flex items-center justify-center ml-0.5">
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.3} />
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {/* Pivot Center: The '+' Button rotated 45° into '×' to close */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="关闭扇形选择器"
          className="absolute right-4 bottom-4 w-[56px] h-[56px] rounded-full bg-[#0D0E12] text-white border-2 border-white/85 shadow-[0_12px_28px_rgba(13,14,18,0.28)] flex items-center justify-center z-40 active:scale-95 transition-transform"
        >
          <Plus
            className={`w-6 h-6 transition-transform duration-300 ${entered ? 'rotate-45' : 'rotate-0'}`}
            strokeWidth={2.5}
          />
        </button>
      </div>
    </div>
  );
};
