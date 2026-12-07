import React, { useEffect, useState } from 'react';
import { X, Timer, Sparkles, Waves, CheckCircle2 } from 'lucide-react';
import { DiveMode, RarityResult } from '../types';
import { scoreDailyDive } from '../utils/scoring';

interface DailyDiveDrawerProps {
  onClose: () => void;
  onSubmitResult: (res: RarityResult) => void;
}

const MODE_META: Record<DiveMode, { label: string; prompt: string; chips: string[] }> = {
  enum: {
    label: '枚举挑货题',
    prompt: '说出一个买完最容易在角落吃灰的居家小家电',
    chips: ['空气炸锅', 'iPad', '超声波洗眼镜机'],
  },
  blind: {
    label: '真实纠结盲测',
    prompt: '月薪 8k 裸辞 Gap 两个月前，要不要花 ¥1,899 买降噪耳机？',
    chips: ['闲鱼二手保值率高', '先守住现金流买平替', '咖啡馆每天用 5 小时刚需'],
  },
  price: {
    label: '精准估价题',
    prompt: '直播间卖 ¥1,200 的大牌电动洗脸仪，闲鱼 95 新二手均价是多少？',
    chips: [],
  },
};

export const DailyDiveDrawer: React.FC<DailyDiveDrawerProps> = ({ onClose, onSubmitResult }) => {
  const [mode, setMode] = useState<DiveMode>('enum');
  const [input, setInput] = useState('');
  const [stance, setStance] = useState<'buy' | 'skip'>('skip');
  const [guessPrice, setGuessPrice] = useState(320);
  const [secondsLeft, setSecondsLeft] = useState(25);
  const [diving, setDiving] = useState(false);
  const [divingMeters, setDivingMeters] = useState(0);

  useEffect(() => {
    if (diving) return;
    setSecondsLeft(25);
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, diving]);

  const handleSubmit = () => {
    if (mode !== 'price' && !input.trim()) return;
    const res = scoreDailyDive(mode, mode === 'price' ? `¥${guessPrice}` : input, {
      stance,
      guessPrice,
    });
    setDiving(true);
    let current = 0;
    const step = Math.ceil(res.depthMeters / 16);
    const timer = window.setInterval(() => {
      current = Math.min(res.depthMeters, current + step);
      setDivingMeters(current);
      if (current >= res.depthMeters) {
        window.clearInterval(timer);
        window.setTimeout(() => {
          onSubmitResult(res);
        }, 320);
      }
    }, 45);
  };

  const meta = MODE_META[mode];

  return (
    <div className="absolute inset-0 z-50 bg-[#111318]/40 backdrop-blur-xs flex flex-col justify-end">
      <div className="bg-white rounded-t-[32px] px-5 pt-4 pb-6 shadow-[0_-16px_48px_rgba(17,19,24,0.16)] max-h-[88%] overflow-y-auto no-scrollbar">
        {diving ? (
          <div className="py-14 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#EBF0FC] flex items-center justify-center mb-4">
              <Waves className="w-8 h-8 text-[#111318] animate-pulse" strokeWidth={1.8} />
            </div>
            <div className="text-[36px] font-semibold tracking-[-0.03em] text-[#111318] tabular-nums">
              {divingMeters.toLocaleString()}m
            </div>
            <div className="text-[12px] font-semibold uppercase tracking-widest text-[#F59E3F] mt-1">
              DIVING · DEPTH SONAR
            </div>
            <p className="text-[13px] text-[#646A78] mt-3">正在比对全网稀有度并匹配同频撞脑洞的人…</p>
          </div>
        ) : (
          <>
            {/* Top Bar */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold text-[#111318]">今日购物深潜 #042</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FCEFE4] text-[#111318] text-[12px] font-semibold tabular-nums">
                  <Timer className="w-3 h-3 text-[#F59E3F]" strokeWidth={2.2} />
                  {secondsLeft}s
                </span>
              </div>
              <button
                onClick={onClose}
                aria-label="关闭深潜抽屉"
                className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318]"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Countdown Progress Bar */}
            <div className="h-1.5 w-full rounded-full bg-[#F2F4F8] overflow-hidden mb-4">
              <div
                className="h-full bg-[#F59E3F] transition-all duration-1000 ease-linear"
                style={{ width: `${(secondsLeft / 25) * 100}%` }}
              />
            </div>

            {/* 3 Question Type Demo Switcher */}
            <div className="flex items-center gap-1.5 bg-[#F4F5F8] p-1 rounded-full mb-4">
              {(Object.keys(MODE_META) as DiveMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMode(m);
                    setInput('');
                  }}
                  className={`flex-1 py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                    mode === m ? 'bg-[#111318] text-white' : 'text-[#646A78]'
                  }`}
                >
                  {MODE_META[m].label}
                </button>
              ))}
            </div>

            {/* Question Prompt */}
            <h3 className="text-[18px] font-semibold leading-[1.35] text-[#111318] mb-4">{meta.prompt}</h3>

            {/* Blind Test Stance */}
            {mode === 'blind' && (
              <div className="grid grid-cols-2 gap-2.5 mb-3">
                <button
                  onClick={() => setStance('buy')}
                  className={`h-11 rounded-full text-[13px] font-medium border transition-colors ${
                    stance === 'buy'
                      ? 'bg-[#111318] text-white border-[#111318]'
                      : 'bg-white text-[#111318] border-black/10'
                  }`}
                >
                  支持买
                </button>
                <button
                  onClick={() => setStance('skip')}
                  className={`h-11 rounded-full text-[13px] font-medium border transition-colors ${
                    stance === 'skip'
                      ? 'bg-[#111318] text-white border-[#111318]'
                      : 'bg-white text-[#111318] border-black/10'
                  }`}
                >
                  劝退
                </button>
              </div>
            )}

            {/* Price Estimation Slider */}
            {mode === 'price' ? (
              <div className="bg-[#F6F7FB] rounded-[20px] p-4 mb-4">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-[12px] text-[#646A78]">拖动估算闲鱼 95 新均价</span>
                  <span className="text-[24px] font-semibold text-[#111318] tabular-nums">¥{guessPrice}</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1200}
                  step={10}
                  value={guessPrice}
                  onChange={(e) => setGuessPrice(Number(e.target.value))}
                  className="w-full accent-[#111318]"
                />
                <div className="flex justify-between text-[11px] text-[#646A78] mt-1 tabular-nums">
                  <span>¥50</span>
                  <span>¥600</span>
                  <span>¥1,200 (原价)</span>
                </div>
              </div>
            ) : (
              <>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={mode === 'enum' ? '输入一件小家电名称（如：超声波洗眼镜机）' : '写一句核心理由（如：闲鱼保值/守住现金流）'}
                  className="w-full h-12 px-4 rounded-[18px] bg-[#F4F5F8] text-[14px] text-[#111318] placeholder:text-[#8E94A4] focus:outline-none focus:ring-2 focus:ring-[#111318]"
                />
                {/* 3 Inspiration Chips */}
                <div className="mt-3 mb-5">
                  <div className="text-[11px] font-medium text-[#646A78] mb-2">灵感胶囊（点击填入）</div>
                  <div className="flex flex-wrap gap-2">
                    {meta.chips.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => setInput(chip)}
                        className="px-3 py-1.5 rounded-full bg-white border border-black/10 text-[12px] font-medium text-[#111318] hover:bg-[#F4F5F8] active:scale-95 transition-transform"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              onClick={handleSubmit}
              disabled={mode !== 'price' && !input.trim()}
              className="w-full h-12 rounded-full bg-[#111318] disabled:bg-[#111318]/25 text-white text-[14px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Sparkles className="w-4 h-4" strokeWidth={2} />
              <span>提交并下潜探测</span>
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#646A78]">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
              <span>6 档逆向稀有度判分 · 含 Too Clever 撞梗彩蛋</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
