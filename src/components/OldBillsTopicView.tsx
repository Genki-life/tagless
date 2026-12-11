import React from 'react';

export interface BillTopicItem {
  id: string;
  topicTitle: string;
  participantsText: string;
  topicTag: string;
  itemName: string;
  itemPrice: string;
  itemRoast: string;
  itemImage: string;
}

const EDITOR_BILL_TOPICS: BillTopicItem[] = [
  {
    id: 'topic-upcycle-tax',
    topicTitle: '晒出你在经济上行期购买的智商税宝贝',
    participantsText: '3,842人已参与',
    topicTag: '#晒出你在经济上行期购买的智商税宝贝',
    itemName: '家用射频美容仪',
    itemPrice: '¥2,999',
    itemRoast: '当年咬牙分期，如今吃灰两年',
    itemImage: './stickers/bill-beauty-device.png',
  },
  {
    id: 'topic-promo-addon',
    topicTitle: '翻出你买过最后悔的一笔大促凑单',
    participantsText: '1,954人已参与',
    topicTag: '#翻出你买过最后悔的一笔大促凑单',
    itemName: '凑单冷门香薰礼盒',
    itemPrice: '¥328',
    itemRoast: '为了满300减50硬凑，至今没拆封',
    itemImage: './stickers/bill-candle-gift.png',
  },
  {
    id: 'topic-dusty-appliance',
    topicTitle: '哪件小家电买完三天就彻底吃灰',
    participantsText: '2,619人已参与',
    topicTag: '#哪件小家电买完三天就彻底吃灰',
    itemName: '多功能三明治早餐机',
    itemPrice: '¥459',
    itemRoast: '用了两次嫌洗烤盘太麻烦',
    itemImage: './stickers/bill-breakfast-maker.png',
  },
];

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 1, 3, 1, 1, 2];

interface OldBillsTopicViewProps {
  onOpenReceiptPublisher: (topicTag: string) => void;
}

export const OldBillsTopicView: React.FC<OldBillsTopicViewProps> = ({ onOpenReceiptPublisher }) => {
  return (
    <div className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-[#FAFAFC]">
      {EDITOR_BILL_TOPICS.map((topic) => (
        <section
          key={topic.id}
          className="h-full w-full snap-start snap-always relative flex flex-col justify-between pt-[92px] pb-[calc(var(--dock-height)+30px)] px-4 overflow-hidden bg-[#FAFAFC]"
        >
          {/* Rounded Big Card with Warm Honey-Amber Radial Sky */}
          <div
            style={{
              background: 'radial-gradient(circle at 50% 34%, #FFFDF7 0%, #FFF4D9 52%, #FBE4B0 100%)',
            }}
            className="relative z-10 flex-1 rounded-[32px] ring-1 ring-white/90 shadow-[0_20px_48px_rgba(148,96,24,0.10)] flex flex-col overflow-hidden"
          >
            {/* Upper Stage: z-0 Giant 'Bills' Watermark -> z-10 Tilted Ticket with Transparent Product Cutout */}
            <div className="relative flex-1 w-full overflow-hidden flex flex-col items-center justify-center px-4 pt-5 pb-2">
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
                className="pointer-events-none absolute top-[15%] left-1/2 -translate-x-1/2 z-0 font-display font-extrabold tracking-[-0.03em] leading-none select-none whitespace-nowrap"
              >
                Bills
              </div>

              {/* Layer 2 (z-10): Tilted Paper Bill Ticket (No Editor Pill, Concrete Item + Transparent PNG) */}
              <div className="relative z-10 w-full max-w-[306px] mt-9 animate-sticker-float">
                <div className="relative -rotate-[2.5deg] rounded-[18px] bg-[#FCF9F1] border border-white/95 shadow-[0_16px_32px_rgba(145,94,24,0.14)] px-5 pt-4 pb-3.5 text-center overflow-hidden">
                  {/* Left & Right Ticket Punch Notches */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-2.5 bottom-[34px] w-5 h-5 rounded-full bg-[#FCEAC0] shadow-inner"
                  />

                  {/* Transparent-Background Product PNG Seamlessly Embedded on Ticket Paper */}
                  <div className="h-[92px] flex items-center justify-center">
                    <img
                      src={topic.itemImage}
                      alt={topic.itemName}
                      className="max-h-[88px] max-w-[136px] w-auto h-auto object-contain select-none pointer-events-none drop-shadow-[0_6px_12px_rgba(120,82,30,0.16)]"
                    />
                  </div>

                  {/* Concrete Product Name + Price */}
                  <h3 className="mt-2.5 font-display text-[17.5px] font-black text-[#1B1814] leading-snug tracking-[-0.015em] tabular-nums">
                    {topic.itemName} · <span className="text-[#C97C1E]">{topic.itemPrice}</span>
                  </h3>

                  {/* Short Candid Post-Purchase Roast */}
                  <p className="mt-1 text-[12px] font-medium text-[#7A7062] leading-snug">
                    {topic.itemRoast}
                  </p>

                  {/* Dashed Perforation Divider + Warm Barcode Strip */}
                  <div className="mt-3.5 pt-3 border-t border-dashed border-[#D8CBB8]">
                    <div
                      aria-hidden="true"
                      className="mx-auto w-[62%] h-[17px] flex items-stretch justify-between gap-[1.5px] opacity-40"
                    >
                      {BARCODE_WIDTHS.map((w, i) => (
                        <span key={i} className="bg-[#7D6B55] rounded-[0.5px]" style={{ flex: w }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Warm Amber-Caramel Wave Banner (Topic Headline + Participants Only) */}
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
                  {topic.topicTitle}
                </h2>
                <p className="mt-1 text-[13px] font-medium text-white/88 tabular-nums truncate">
                  {topic.participantsText}
                </p>
              </div>
            </div>
          </div>

          {/* Strictly 1 Full-Width Primary Pill Button Below Card: 晒账单 */}
          <div className="mt-3 shrink-0">
            <button
              onClick={() => onOpenReceiptPublisher(topic.topicTag)}
              className="w-full h-[50px] rounded-full bg-[#D98D32] hover:bg-[#CB8026] text-white font-display text-[15.5px] font-extrabold shadow-[0_10px_22px_rgba(217,141,50,0.3)] active:scale-97 transition-all"
            >
              晒账单
            </button>
          </div>
        </section>
      ))}
    </div>
  );
};
