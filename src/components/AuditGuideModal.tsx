import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, GripVertical, X } from 'lucide-react';

interface AuditGuideModalProps {
  onClose: () => void;
  onStartGame: () => void;
}

const SLIDES = [
  {
    id: 'q1',
    title: '01 · 价格排序（满分 100）',
    desc: '20 秒内拖拽 4 件热门商品，按官方零售价从高到低排序。每排对 1 个位置得 25 分，零打字轻松暖场。',
  },
  {
    id: 'q2',
    title: '02 · 拆溢价估价（满分 100）',
    desc: '15 秒内滑动标尺，猜出商品的二手 95 新均价。估价越贴近真实成交价得分越高，误差 5% 内直接拿满分。',
  },
  {
    id: 'q3',
    title: '03 · 稀有度枚举（满分 100）',
    desc: '25 秒内输入 1 个符合条件的宝藏品牌或平替。回答越冷门且懂行，下潜越深、得分越高；小心撞梗吐槽彩蛋！',
  },
  {
    id: 'q4',
    title: '04 · 接力比早（满分 100）',
    desc: '25 秒内说出一个比上一位玩家创立年份更早的同品类品牌。相差年份越久得分越高，更晚或同岁则挑战失败。',
  },
  {
    id: 'q5',
    title: '05 · 30 秒狂飙（满分 100）',
    desc: '30 秒内尽可能多敲出符合品类的品牌名称（支持简称）。大众牌 +10 分、小众牌 +20 分，拼手速与库存冲刺满分！',
  },
] as const;

export const AuditGuideModal: React.FC<AuditGuideModalProps> = ({ onClose, onStartGame }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const goToPage = (idx: number) => {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, idx));
    setPageIndex(clamped);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: clamped * trackRef.current.clientWidth,
        behavior: 'smooth',
      });
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== pageIndex && next >= 0 && next < SLIDES.length) {
      setPageIndex(next);
    }
  };

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-[80] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-[330px] w-[88vw] rounded-[24px] bg-[#FBF9F4] border-[2px] border-[#34385A] shadow-[0_22px_48px_rgba(20,24,56,0.32)] overflow-hidden"
      >
        {/* Top Indigo Pixel Header Bar */}
        <div className="bg-[#5358D6] px-4 py-3 flex items-center justify-between border-b-[2px] border-[#34385A]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-[2px] bg-[#A5F3FC] shadow-[0_0_6px_rgba(165,243,252,0.8)]" />
            <span className="font-display text-[14px] font-extrabold text-white tracking-[0.04em]">
              今日 5 题玩法说明
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-white/95 bg-[#2A2E6E]/65 px-2 py-0.5 rounded-full tabular-nums">
              {pageIndex + 1} / {SLIDES.length}
            </span>
            <button
              onClick={onClose}
              aria-label="关闭玩法说明"
              className="w-6 h-6 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center active:scale-90 transition-transform"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Carousel Container */}
        <div className="relative">
          {/* Desktop Edge Navigation Arrows */}
          {pageIndex > 0 && (
            <button
              onClick={() => goToPage(pageIndex - 1)}
              aria-label="上一页"
              className="absolute left-1.5 top-[92px] z-20 w-7 h-7 rounded-full bg-white/88 border border-[#34385A]/15 shadow-sm flex items-center justify-center text-[#34385A] hover:bg-white active:scale-90 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {pageIndex < SLIDES.length - 1 && (
            <button
              onClick={() => goToPage(pageIndex + 1)}
              aria-label="下一页"
              className="absolute right-1.5 top-[92px] z-20 w-7 h-7 rounded-full bg-white/88 border border-[#34385A]/15 shadow-sm flex items-center justify-center text-[#34385A] hover:bg-white active:scale-90 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          <div
            ref={trackRef}
            onScroll={handleScroll}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
          >
            {SLIDES.map((slide, idx) => (
              <div key={slide.id} className="w-full shrink-0 snap-center px-4 pt-4 pb-2">
                {/* Upper Half: Non-Interactive Miniature High-Fidelity UI Mockup */}
                <div className="pointer-events-none select-none rounded-[18px] bg-gradient-to-b from-[#F1F0FA] to-[#EAE7F5] border-[1.5px] border-[#34385A]/20 p-3 h-[186px] flex flex-col justify-center relative overflow-hidden shadow-[inset_0_2px_0_rgba(255,255,255,0.85)]">
                  {/* Subtle pixel grid corner decoration */}
                  <span className="absolute top-2 right-2 font-mono text-[9px] font-bold text-[#5358D6]/50">
                    Q0{idx + 1} PREVIEW
                  </span>

                  {/* Slide 1: Q1 Price Sorting Mockup */}
                  {idx === 0 && (
                    <div className="space-y-1.5 pt-2">
                      {/* Elevated dragging card */}
                      <div className="relative z-10 -rotate-[1.2deg] scale-[1.02] rounded-[11px] bg-white border-[1.5px] border-[#5358D6] px-2.5 py-1.5 flex items-center justify-between shadow-[0_6px_14px_rgba(83,88,214,0.22)]">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-4 h-4 rounded-full bg-[#5358D6] text-white text-[9px] font-black flex items-center justify-center">
                            1
                          </span>
                          <span className="text-[11px] font-bold text-[#0D0E12] truncate">戴森高速吹风机</span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="px-1.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] font-mono text-[9px] font-extrabold">
                            +25 PTS
                          </span>
                          <GripVertical className="w-3.5 h-3.5 text-[#5358D6]" />
                        </div>
                      </div>

                      {[
                        { rank: 2, name: '巴慕达蒸汽烤面包机' },
                        { rank: 3, name: '摩飞多功能料理锅' },
                        { rank: 4, name: '徕芬高速吹风机' },
                      ].map((row) => (
                        <div
                          key={row.rank}
                          className="rounded-[10px] bg-white/85 border border-[#34385A]/12 px-2.5 py-1.5 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-4 h-4 rounded-full bg-[#ECEEF6] text-[#646A78] text-[9px] font-bold flex items-center justify-center">
                              {row.rank}
                            </span>
                            <span className="text-[10.5px] font-semibold text-[#3C415C] truncate">{row.name}</span>
                          </div>
                          <GripVertical className="w-3 h-3 text-[#9CA3AF]" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Slide 2: Q2 Resale Price Slider Mockup */}
                  {idx === 1 && (
                    <div className="flex flex-col items-center justify-between h-full py-1">
                      <div className="flex items-center gap-3 w-full px-1">
                        <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#34385A]/10 flex items-center justify-center p-1 shadow-xs shrink-0">
                          <img
                            src="./stickers/headphones.png"
                            alt="头戴降噪耳机"
                            className="w-14 h-14 object-contain"
                          />
                        </div>
                        <div className="space-y-1 text-left">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-[#FDF2F5] border border-[#F7C6D4] text-[#B82E58] text-[10px] font-bold">
                            官方价 ¥1,899
                          </span>
                          <div className="text-[11px] font-bold text-[#1E2235]">二手 95 新真实均价</div>
                          <div className="text-[10px] text-[#646A78]">滑动下方标尺精准估价</div>
                        </div>
                      </div>

                      {/* Slider Track + Floating Tolerance Badge */}
                      <div className="w-full pt-4 px-1">
                        <div className="relative w-full">
                          <div className="absolute -top-7 left-[56%] -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#059669] text-white font-mono text-[9.5px] font-extrabold shadow-sm">
                            误差 ≤5% · +100
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-white border border-[#34385A]/15 overflow-hidden">
                            <div className="h-full w-[56%] rounded-full bg-gradient-to-r from-[#818CF8] to-[#5358D6]" />
                          </div>
                          {/* Thumb */}
                          <div className="absolute top-1/2 left-[56%] -translate-x-1/2 -translate-y-1/2 w-4.5 h-4.5 rounded-full bg-white border-[2.5px] border-[#5358D6] shadow-md" />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-[#646A78]">
                          <span>¥200</span>
                          <span className="font-black text-[#5358D6] text-[11px]">¥1,100</span>
                          <span>¥1,800</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Slide 3: Q3 Reverse Rarity Enumeration Mockup */}
                  {idx === 2 && (
                    <div className="space-y-2.5 pt-2">
                      {/* Fake Input Box */}
                      <div className="rounded-[12px] bg-white border-[1.5px] border-[#5358D6] px-3 py-2 flex items-center justify-between shadow-xs">
                        <span className="text-[13px] font-extrabold text-[#0D0E12]">
                          必迈<span className="inline-block w-[1.5px] h-3.5 bg-[#5358D6] ml-0.5 align-middle" />
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#5358D6] font-mono text-[9.5px] font-extrabold">
                          稀有洞察 +60
                        </span>
                      </div>

                      {/* 6-tier colored rarity ladder */}
                      <div className="rounded-[12px] bg-white/85 border border-[#34385A]/10 p-2 space-y-1.5">
                        <div className="grid grid-cols-6 gap-1 text-center">
                          {[
                            { label: '浮游', pts: '10', bg: 'bg-[#E5E7EB]', text: 'text-[#6B7280]', active: false },
                            { label: '撞梗', pts: '15', bg: 'bg-[#FEE2E2]', text: 'text-[#DC2626]', active: false },
                            { label: '鱼群', pts: '30', bg: 'bg-[#FEF3C7]', text: 'text-[#B45309]', active: false },
                            { label: '稀有', pts: '60', bg: 'bg-[#5358D6]', text: 'text-white', active: true },
                            { label: '深海', pts: '85', bg: 'bg-[#D1FAE5]', text: 'text-[#047857]', active: false },
                            { label: '挑一', pts: '100', bg: 'bg-[#E0E7FF]', text: 'text-[#3730A3]', active: false },
                          ].map((tier) => (
                            <div
                              key={tier.label}
                              className={`rounded-[8px] py-1.5 px-0.5 flex flex-col items-center justify-center ${tier.bg} ${tier.text} ${
                                tier.active ? 'ring-2 ring-[#5358D6]/35 scale-105 shadow-xs' : 'opacity-80'
                              }`}
                            >
                              <span className="text-[8.5px] font-bold leading-tight">{tier.label}</span>
                              <span className="font-mono text-[9px] font-black leading-tight mt-0.5">{tier.pts}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-[#646A78] px-0.5">
                          <span>大众共识</span>
                          <span className="font-bold text-[#5358D6]">越冷门懂行 · 分数越高 →</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Slide 4: Q4 Relay Vintage Brand Duel Mockup */}
                  {idx === 3 && (
                    <div className="space-y-2 pt-2">
                      {/* Upper rival bar */}
                      <div className="rounded-[12px] bg-[#1D223B] text-white px-3 py-2 flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-[#3B4270] text-[9px] font-bold flex items-center justify-center">
                            冰
                          </span>
                          <span className="text-[10.5px] font-semibold text-[#C7D2FE]">@可乐加冰</span>
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#FDE68A]">耐克 · 1964</span>
                      </div>

                      {/* Center win badge */}
                      <div className="flex items-center justify-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#6EE7B7] text-[#047857] font-mono text-[10px] font-extrabold shadow-xs">
                          ⚡ 早 58 年 · 挑战成功 +65
                        </span>
                      </div>

                      {/* Your input bar */}
                      <div className="rounded-[12px] bg-white border-[1.5px] border-[#5358D6] px-3 py-2 flex items-center justify-between shadow-xs">
                        <span className="text-[10.5px] font-bold text-[#5358D6]">你的输入</span>
                        <span className="font-mono text-[11.5px] font-black text-[#0D0E12]">New Balance · 1906</span>
                      </div>
                    </div>
                  )}

                  {/* Slide 5: Q5 30s Shoe Brand Blitz Mockup */}
                  {idx === 4 && (
                    <div className="flex flex-col justify-between h-full pt-2 pb-0.5">
                      {/* Urgent red countdown strip */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between font-mono text-[9.5px] font-bold">
                          <span className="text-[#E53E70]">30s 狂飙倒计时</span>
                          <span className="text-[#E53E70]">04s</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-white border border-[#F7C6D4] overflow-hidden">
                          <div className="h-full w-[28%] rounded-full bg-[#E53E70]" />
                        </div>
                      </div>

                      {/* Popping colorful brand tags */}
                      <div className="flex flex-wrap gap-1.5 py-1.5">
                        <span className="px-2 py-1 rounded-full bg-[#EEF0FF] border border-[#C7D2FE] text-[#3730A3] text-[10px] font-extrabold">
                          耐克 +10
                        </span>
                        <span className="px-2 py-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-[10px] font-extrabold">
                          回力 +10
                        </span>
                        <span className="px-2 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[10px] font-extrabold shadow-xs">
                          萨洛蒙 +20
                        </span>
                        <span className="px-2 py-1 rounded-full bg-[#FDF2F5] border border-[#F7C6D4] text-[#9D174D] text-[10px] font-extrabold shadow-xs">
                          HOKA +20
                        </span>
                      </div>

                      {/* Fast input bar */}
                      <div className="rounded-[10px] bg-white border border-[#34385A]/20 px-2.5 py-1.5 flex items-center justify-between">
                        <span className="text-[10.5px] text-[#9CA3AF]">输入鞋牌按回车立即计分…</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#5358D6] text-white font-mono text-[9px] font-bold">
                          回车
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Lower Half: Title + Concise 2-line Description */}
                <div className="mt-3.5 text-center px-1">
                  <h3 className="font-display text-[15px] font-black text-[#181B32] tracking-[-0.01em]">
                    {slide.title}
                  </h3>
                  <p className="mt-1.5 text-[12px] leading-[1.55] text-[#555A70] min-h-[56px]">
                    {slide.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pagination Dots + Bottom CTA / Hint */}
        <div className="px-4 pb-4 pt-1 flex flex-col items-center gap-3">
          {/* 5 Clickable Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5">
            {SLIDES.map((s, idx) => {
              const active = idx === pageIndex;
              return (
                <button
                  key={s.id}
                  onClick={() => goToPage(idx)}
                  aria-label={`第 ${idx + 1} 页`}
                  className={`h-1.5 rounded-full transition-all duration-250 ${
                    active ? 'w-5 bg-[#5358D6]' : 'w-1.5 bg-[#D4D6E4] hover:bg-[#AEB3CC]'
                  }`}
                />
              );
            })}
          </div>

          {/* Pages 1-4: swipe hint; Page 5: Solid Indigo Start Button */}
          {pageIndex < SLIDES.length - 1 ? (
            <div className="h-[42px] flex items-center justify-center text-[11.5px] font-medium text-[#7A8099]">
              ← 左右滑动查看下一种玩法 →
            </div>
          ) : (
            <button
              onClick={() => {
                onClose();
                onStartGame();
              }}
              className="w-full h-[42px] rounded-full bg-[#5358D6] hover:bg-[#464BC4] text-white font-display text-[14px] font-extrabold tracking-[0.04em] shadow-[0_8px_18px_rgba(83,88,214,0.28)] active:scale-97 transition-all"
            >
              懂了，开始验货
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
