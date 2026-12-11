import React, { useRef, useState } from 'react';

export interface BillTopicItem {
  id: string;
  title: string;
  subtitle: string;
  participantsText: string;
  topicTag: string;
}

const EDITOR_BILL_TOPICS: BillTopicItem[] = [
  {
    id: 'topic-upcycle-tax',
    title: '晒出你在经济上行期购买的智商税宝贝',
    subtitle: '聊聊当年冲动下单、如今闲置吃灰的老物件',
    participantsText: '3,842人已参与',
    topicTag: '#晒出你在经济上行期购买的智商税宝贝',
  },
  {
    id: 'topic-dusty-appliance',
    title: '哪件小家电买完三天就彻底吃灰',
    subtitle: '晒晒你最离谱的“精致生活前置装备”账单',
    participantsText: '2,619人已参与',
    topicTag: '#哪件小家电买完三天就彻底吃灰',
  },
  {
    id: 'topic-promo-addon',
    title: '翻出你买过最后悔的一笔大促凑单',
    subtitle: '满 300 减 50 到底省了钱还是多交了学费',
    participantsText: '1,954人已参与',
    topicTag: '#翻出你买过最后悔的一笔大促凑单',
  },
];

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 1, 3, 1, 1, 2];

interface OldBillsTopicViewProps {
  onOpenReceiptPublisher: (topicTag: string) => void;
}

export const OldBillsTopicView: React.FC<OldBillsTopicViewProps> = ({ onOpenReceiptPublisher }) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(EDITOR_BILL_TOPICS.length - 1, idx));
    if (clamped !== activeIdx) {
      setActiveIdx(clamped);
    }
  };

  const scrollToTopic = (idx: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    setActiveIdx(idx);
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  const activeTopic = EDITOR_BILL_TOPICS[activeIdx] || EDITOR_BILL_TOPICS[0];

  return (
    <section className="h-full w-full relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]">
      {/* Horizontal Snap Carousel for Editor-Initiated Bill Topics */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex-1 flex overflow-x-scroll snap-x snap-mandatory no-scrollbar rounded-[32px] shadow-[0_20px_48px_rgba(148,96,24,0.10)] ring-1 ring-white/90"
      >
        {EDITOR_BILL_TOPICS.map((topic) => (
          <div
            key={topic.id}
            style={{
              background: 'radial-gradient(circle at 50% 34%, #FFFDF7 0%, #FFF4D9 52%, #FBE4B0 100%)',
            }}
            className="w-full h-full shrink-0 snap-start snap-always flex flex-col overflow-hidden relative"
          >
            {/* Upper Stage: z-0 Giant 'Bills' Watermark -> z-10 Tilted Ticket Card Overlapping Lower Half */}
            <div className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center px-4 pt-6 pb-2">
              {/* Layer 1 (z-0): Giant Vertical-Gradient Background Word 'Bills' */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, rgba(206, 142, 54, 0.44) 0%, rgba(206, 142, 54, 0.08) 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  color: 'transparent',
                  fontSize: '104px',
                }}
                className="pointer-events-none absolute top-[17%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
              >
                Bills
              </div>

              {/* Layer 2 (z-10): Tilted Paper Topic Ticket Card Overlapping Lower Half of 'Bills' */}
              <div className="relative z-10 w-full max-w-[306px] mt-10 animate-sticker-float">
                <div className="relative -rotate-[2.5deg] rounded-[16px] bg-[#FCF9F1] border border-white/95 shadow-[0_16px_32px_rgba(145,94,24,0.14)] px-5 pt-5 pb-3.5 text-center overflow-hidden">
                  {/* Left & Right Ticket Punch Notches */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner"
                  />

                  {/* Top Editor Topic Pill */}
                  <span className="inline-block px-3.5 py-1 rounded-full bg-[#D89236] text-white font-display text-[11.5px] font-bold tracking-wide shadow-xs">
                    小编话题
                  </span>

                  {/* Main Topic Headline */}
                  <h3 className="mt-3 font-display text-[20px] font-black text-[#1B1814] leading-[1.35] tracking-[-0.015em]">
                    {topic.title}
                  </h3>

                  {/* Topic Guidance Subtitle */}
                  <p className="mt-2 text-[12px] font-medium text-[#7A7062] leading-snug">
                    {topic.subtitle}
                  </p>

                  {/* Dashed Perforation Divider */}
                  <div className="mt-4 pt-3 border-t border-dashed border-[#D8CBB8]">
                    {/* Minimal Warm Barcode Strip */}
                    <div
                      aria-hidden="true"
                      className="mx-auto w-[62%] h-[18px] flex items-stretch justify-between gap-[1.5px] opacity-40"
                    >
                      {BARCODE_WIDTHS.map((w, i) => (
                        <span key={i} className="bg-[#7D6B55] rounded-[0.5px]" style={{ flex: w }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Minimal Horizontal Swipe Indicator Dots */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                {EDITOR_BILL_TOPICS.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-label={`切换到话题 ${i + 1}`}
                    onClick={() => scrollToTopic(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === activeIdx ? 'w-4 bg-[#D48A2D]' : 'w-1.5 bg-[#D48A2D]/30'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Bottom Warm Amber-Caramel Wave Banner (Title + Participants Only, ZERO Arrow Icon!) */}
            <div className="relative shrink-0">
              <svg
                viewBox="0 0 360 32"
                preserveAspectRatio="none"
                className="block w-full h-[28px] -mb-[1px]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={`billsWaveGrad-${topic.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#D98D32" />
                    <stop offset="100%" stopColor="#CC8026" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,18 C65,4 135,28 215,12 C275,0 325,18 360,10 L360,32 L0,32 Z"
                  fill="#F0CD92"
                  fillOpacity="0.72"
                />
                <path
                  d="M0,20 C80,30 155,6 245,18 C295,24 335,12 360,16 L360,32 L0,32 Z"
                  fill={`url(#billsWaveGrad-${topic.id})`}
                />
              </svg>

              <div
                style={{ background: 'linear-gradient(90deg, #D98D32 0%, #CC8026 100%)' }}
                className="px-5 pt-2.5 pb-5"
              >
                <h2 className="font-display text-[17.5px] font-black text-white tracking-[-0.015em] leading-snug truncate">
                  {topic.title}
                </h2>
                <p className="mt-1 text-[13px] font-medium text-white/88 tabular-nums truncate">
                  {topic.participantsText}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Strictly 1 Full-Width Primary Pill Button Below Card: 晒账单 */}
      <div className="mt-3 shrink-0">
        <button
          onClick={() => onOpenReceiptPublisher(activeTopic.topicTag)}
          className="w-full h-[50px] rounded-full bg-[#D98D32] hover:bg-[#CB8026] text-white font-display text-[15.5px] font-extrabold shadow-[0_10px_22px_rgba(217,141,50,0.3)] active:scale-97 transition-all"
        >
          晒账单
        </button>
      </div>
    </section>
  );
};
