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
  { id: 'wish', title: '求拆 / 准', sub: '单品贴纸决策', accentBg: '#98B5FF', accentText: '#111318', Icon: Scissors },
  { id: 'pk', title: '选哪个 PK', sub: 'A/B 双品对比', accentBg: '#E79EFF', accentText: '#111318', Icon: Scale },
  { id: 'receipt', title: '离谱旧账单', sub: '小票晒踩坑', accentBg: '#F59E3F', accentText: '#111318', Icon: Receipt },
  { id: 'party', title: '拔草炸弹房', sub: '群聊接龙局', accentBg: '#FFD21E', accentText: '#111318', Icon: Flame },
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
    posRef.current = clamp(posRef.current + deltaItems, -0.35, OPTIONS.length - 0.65);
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
      targetRef.current = clamp(Math.round(projected), 0, OPTIONS.length - 1);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    lastDragEndRef.current = performance.now();
    const deltaItems = e.deltaY / 140;
    posRef.current = clamp(posRef.current + deltaItems, -0.25, OPTIONS.length - 0.75);
    targetRef.current = posRef.current;
    setScrollPos(posRef.current);
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      targetRef.current = clamp(Math.round(posRef.current), 0, OPTIONS.length - 1);
    }, 110);
  };

  const handleItemClick = (e: React.MouseEvent, index: number, id: PublishChoice) => {
    e.stopPropagation();
    // Strictly block synthetic click right after dragging or wheel scrolling
    if (movedRef.current || performance.now() - lastDragEndRef.current < 320) {
      return;
    }

    // Only allow entering when this option is settled at the 0° horizontal slot
    const isHorizontalFocused = Math.abs(index - posRef.current) < 0.22 && Math.abs(velRef.current) < 0.04;
    if (!isHorizontalFocused) {
      // Off-center items only rotate into horizontal focus; never jump directly
      velRef.current = 0;
      targetRef.current = index;
      return;
    }

    // Tactile click feedback before entering publisher
    if (pressedId) return;
    setPressedId(id);
    window.setTimeout(() => {
      onSelect(id);
    }, 170);
  };

  return (
    <div
      ref={containerRef}
      onClick={onClose}
      onWheel={handleWheel}
      className="absolute inset-0 z-50 overflow-hidden select-none"
    >
      {/* Subtle low-opacity radial mist blooming from bottom-right '+' (blends naturally into home screen, zero boxy modal!) */}
      <div
        style={{
          background:
            'radial-gradient(circle 340px at calc(100% - 43px) calc(100% - 43px), rgba(14, 11, 30, 0.72) 0%, rgba(14, 11, 30, 0.42) 55%, rgba(14, 11, 30, 0.08) 100%)',
          opacity: entered ? 1 : 0,
        }}
        className="absolute inset-0 backdrop-blur-[5px] transition-opacity duration-300"
      />

      {/* Interactive 1/4 Fan Drag Zone anchored to bottom-right quadrant */}
      <div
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

        {/* Radial 1/4 Fan Options rotating around '+' center (330-43, 340-43) */}
        {OPTIONS.map((opt, i) => {
          const delta = i - scrollPos; // 0 = horizontal (level with page!), >0 fans upward into 1/4 quadrant
          const absDelta = Math.abs(delta);
          const angleDeg = delta * angleStepDeg;

          // Hide items that rotate far outside the 1/4 fan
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

          return (
            <div
              key={opt.id}
              onClick={(e) => handleItemClick(e, i, opt.id)}
              style={{
                right: '43px',
                bottom: '43px',
                transformOrigin: 'right center',
                // Rotate clockwise upward from due-left (0deg = perfectly horizontal!)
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
                    pressedId === opt.id
                      ? '#FFD21E'
                      : focus > 0.5
                      ? 'rgba(255, 255, 255, 0.96)'
                      : 'rgba(255, 255, 255, 0.12)',
                  borderColor:
                    pressedId === opt.id
                      ? '#FFD21E'
                      : focus > 0.5
                      ? 'rgba(255,255,255,1)'
                      : 'rgba(255,255,255,0.18)',
                  transform: `scale(${(pressedId === opt.id ? 0.93 : lerp(0.86, 1, focus)).toFixed(3)})`,
                  transformOrigin: 'right center',
                  boxShadow:
                    pressedId === opt.id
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
          className="absolute right-4 bottom-4 w-[54px] h-[54px] rounded-full bg-[#F59E3F] text-[#111318] shadow-[0_10px_28px_rgba(245,158,63,0.48)] flex items-center justify-center z-40 active:scale-95 transition-transform"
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
