import React, { useEffect, useRef, useState } from 'react';
import { X, Scissors, Scale, Receipt, Flame, ArrowRight, type LucideIcon } from 'lucide-react';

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
  {
    id: 'wish',
    title: '求拆 / 准',
    sub: '单品纠结 · AI 贴纸',
    accentBg: '#98B5FF',
    accentText: '#111318',
    Icon: Scissors,
  },
  {
    id: 'pk',
    title: '选哪个 PK',
    sub: 'A / B 双品对比',
    accentBg: '#E79EFF',
    accentText: '#111318',
    Icon: Scale,
  },
  {
    id: 'receipt',
    title: '离谱旧账单',
    sub: '热敏小票晒踩坑',
    accentBg: '#F59E3F',
    accentText: '#111318',
    Icon: Receipt,
  },
  {
    id: 'party',
    title: '拔草炸弹房',
    sub: '4 位房号群聊接龙',
    accentBg: '#FFD21E',
    accentText: '#111318',
    Icon: Flame,
  },
];

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export const PublishArcPicker: React.FC<PublishArcPickerProps> = ({ onClose, onSelect }) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scrollPos, setScrollPos] = useState(0);
  const [dims, setDims] = useState({ width: 390, height: 360 });

  // Physics refs for 60fps spring animation (matching music-festival-lineup)
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const lastYRef = useRef(0);
  const lastTimeRef = useRef(0);
  const snapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateDims = () => {
      if (!viewportRef.current) return;
      const r = viewportRef.current.getBoundingClientRect();
      if (r.width && r.height) setDims({ width: r.width, height: r.height });
    };
    updateDims();
    window.addEventListener('resize', updateDims);
    return () => window.removeEventListener('resize', updateDims);
  }, []);

  // 60fps spring loop
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (!draggingRef.current) {
        const diff = targetRef.current - posRef.current;
        velRef.current = velRef.current * 0.78 + diff * 0.16;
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

  // Arc geometry scaled to bottom-half sheet
  const arcLeftX = 32;
  const radius = clamp(Math.round(dims.height * 1.12), 340, 440);
  const cx = arcLeftX + radius;
  const cy = Math.round(dims.height * 0.5);
  const desiredStepPx = 94;
  const angleStep = Math.asin(clamp(desiredStepPx / radius, 0.2, 0.3));
  const rowWidth = Math.max(260, dims.width - arcLeftX - 26);

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    movedRef.current = false;
    lastYRef.current = e.clientY;
    lastTimeRef.current = performance.now();
    velRef.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dy = e.clientY - lastYRef.current;
    if (Math.abs(dy) > 3) movedRef.current = true;
    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    const deltaItems = -dy / desiredStepPx;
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
    const projected = posRef.current + velRef.current * 4;
    targetRef.current = clamp(Math.round(projected), 0, OPTIONS.length - 1);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    const deltaItems = e.deltaY / 160;
    posRef.current = clamp(posRef.current + deltaItems, -0.25, OPTIONS.length - 0.75);
    targetRef.current = posRef.current;
    setScrollPos(posRef.current);
    if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      targetRef.current = clamp(Math.round(posRef.current), 0, OPTIONS.length - 1);
    }, 120);
  };

  const handleItemClick = (index: number, id: PublishChoice) => {
    if (movedRef.current) return;
    const nearest = Math.round(posRef.current);
    if (index !== nearest) {
      velRef.current = 0;
      targetRef.current = index;
    } else {
      onSelect(id);
    }
  };

  const activeIdx = clamp(Math.round(scrollPos), 0, OPTIONS.length - 1);

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-50 bg-[#080714]/45 backdrop-blur-[2px] flex flex-col justify-end overflow-hidden"
    >
      {/* Translucent Frosted Bottom-Half Selector Floating Over Home Screen */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="h-[58%] w-full rounded-t-[34px] bg-[#141029]/78 backdrop-blur-2xl border-t border-white/18 shadow-[0_-20px_60px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden text-white"
      >
        {/* Top Handle & Compact Header */}
        <div className="px-5 pt-3 pb-1 shrink-0">
          <div className="w-9 h-1 rounded-full bg-white/25 mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-white">发布新内容</h2>
              <p className="text-[11px] text-white/55 mt-0.5">滑动弧线选择类型 · 轻点进入</p>
            </div>
            <button
              onClick={onClose}
              aria-label="关闭发布选择器"
              className="w-8 h-8 rounded-full bg-white/12 border border-white/15 flex items-center justify-center text-white active:scale-90"
            >
              <X className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Curved Arc Wheel Viewport (music-festival-lineup radial physics) */}
        <div
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className="flex-1 relative overflow-hidden touch-none cursor-grab active:cursor-grabbing select-none"
        >
          {/* SVG Circular Track Arc */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" aria-hidden="true">
            <defs>
              <linearGradient id="pubArcFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="18%" stopColor="#FFFFFF" stopOpacity="0.32" />
                <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="url(#pubArcFade)" strokeWidth="1.5" />
          </svg>

          {/* Radial Wheel Items */}
          <div className="absolute inset-0 z-10 pointer-events-none">
            {OPTIONS.map((opt, i) => {
              const delta = i - scrollPos;
              const absDelta = Math.abs(delta);
              const theta = delta * angleStep;

              const x = cx - radius * Math.cos(theta);
              const y = cy + radius * Math.sin(theta);
              const deg = (-theta * 180) / Math.PI;

              const rawFocus = clamp(1 - absDelta / 0.72, 0, 1);
              const focus = rawFocus * rawFocus * (3 - 2 * rawFocus);
              const edgeFade = clamp(1 - Math.max(0, absDelta - 1.5) / 1.1, 0.25, 1);

              const dotScale = lerp(0.55, 1.15, focus);
              const cardScaleX = lerp(0.86, 1, focus);
              const iconScale = lerp(0.82, 1, focus);
              const Icon = opt.Icon;

              return (
                <div
                  key={opt.id}
                  onClick={() => handleItemClick(i, opt.id)}
                  style={{
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg)`,
                    opacity: edgeFade,
                    zIndex: 10 + Math.round(focus * 20),
                  }}
                  className="absolute top-0 left-0 origin-top-left pointer-events-auto cursor-pointer"
                >
                  {/* Dot on the curved track */}
                  <span
                    style={{
                      transform: `translate(-50%, -50%) scale(${dotScale.toFixed(3)})`,
                      backgroundColor: focus > 0.5 ? '#F59E3F' : 'rgba(255,255,255,0.45)',
                      boxShadow: focus > 0.2 ? `0 0 0 ${(focus * 5).toFixed(1)}px rgba(245,158,63,0.28)` : 'none',
                    }}
                    className="absolute left-0 top-0 w-2.5 h-2.5 rounded-full pointer-events-none"
                  />

                  {/* Radial Row extending right from the arc dot */}
                  <div
                    style={{ width: `${rowWidth}px` }}
                    className="absolute left-4 top-0 -translate-y-1/2 h-[74px] flex items-center"
                  >
                    {/* Expanding crisp white pill behind focused item */}
                    <div
                      style={{
                        opacity: focus,
                        transform: `scaleX(${cardScaleX.toFixed(3)}) translateX(${lerp(-10, 0, focus).toFixed(1)}px)`,
                      }}
                      className="absolute left-1 top-1 right-0 bottom-1 rounded-full bg-white shadow-[0_14px_34px_rgba(0,0,0,0.28)] origin-left pointer-events-none"
                    />

                    {/* Circular Icon Badge */}
                    <div
                      style={{
                        backgroundColor: opt.accentBg,
                        color: opt.accentText,
                        transform: `scale(${iconScale.toFixed(3)})`,
                      }}
                      className="relative z-10 w-[56px] h-[56px] ml-2.5 rounded-full flex items-center justify-center shrink-0 shadow-md"
                    >
                      <Icon className="w-6 h-6" strokeWidth={2} />
                    </div>

                    {/* Title + Short Subtitle */}
                    <div className="relative z-10 ml-3.5 flex-1 min-w-0 text-left">
                      <div
                        style={{
                          color: focus > 0.45 ? '#111318' : 'rgba(255,255,255,0.88)',
                        }}
                        className="text-[16px] font-semibold tracking-[-0.02em] truncate"
                      >
                        {opt.title}
                      </div>
                      <div
                        style={{
                          color: focus > 0.45 ? '#F59E3F' : 'rgba(255,255,255,0.52)',
                        }}
                        className="text-[12px] font-medium truncate mt-0.5"
                      >
                        {opt.sub}
                      </div>
                    </div>

                    {/* Right Enter Arrow Pill (visible on focused item) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(opt.id);
                      }}
                      style={{
                        opacity: focus,
                        transform: `scale(${lerp(0.7, 1, focus).toFixed(3)})`,
                      }}
                      aria-label={`进入${opt.title}`}
                      className="relative z-10 mr-3 w-10 h-10 rounded-full bg-[#111318] text-white flex items-center justify-center shrink-0 active:scale-90"
                    >
                      <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Primary Confirm Button for Current Arc Selection */}
        <div className="px-5 pb-5 pt-1 shrink-0">
          <button
            onClick={() => onSelect(OPTIONS[activeIdx].id)}
            className="w-full h-11 rounded-full bg-[#FFD21E] text-[#111318] text-[14px] font-semibold active:scale-[0.98] transition-transform"
          >
            进入「{OPTIONS[activeIdx].title}」
          </button>
        </div>
      </div>
    </div>
  );
};
