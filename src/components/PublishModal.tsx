import React, { useRef, useState } from 'react';
import { ChevronLeft, Sparkles, Upload, Wand2, Shuffle, Check, AlertTriangle } from 'lucide-react';
import { FeedCard } from '../types';
import { polishStoryDeterministic } from '../utils/scoring';

interface PublishModalProps {
  initialShell: 'wish' | 'pk' | 'receipt';
  initialTopicTag?: string | null;
  onBackToPicker: () => void;
  onClose: () => void;
  onPublish: (card: FeedCard) => void;
  onAbortedWithClarity: (savedAmount: number) => void;
}

const SURFACES = [
  { name: '柔雾天蓝', hex: '#EBF0FC' },
  { name: '柔雾薰衣草', hex: '#F2EEFA' },
  { name: '柔雾暖米', hex: '#F6F4EF' },
  { name: '柔雾暖杏', hex: '#FCEFE4' },
  { name: '玫瑰雾粉', hex: '#F6E8EB' },
  { name: '暖雾蜜桃', hex: '#F7E7DF' },
  { name: '燕麦奶茶', hex: '#F1E6D8' },
  { name: '奶油麦黄', hex: '#F5EDD6' },
  { name: '暖雾橄榄', hex: '#EDF0DF' },
  { name: '雾面陶粉', hex: '#ECE1DF' },
];

const PREVIEW_LABEL_CLASS = 'text-[11px] font-semibold text-[#646A78]';

const SHELL_TITLE: Record<'wish' | 'pk' | 'receipt', string> = {
  wish: '求拆 / 准',
  pk: '选哪个 PK',
  receipt: '离谱旧账单',
};

const THERMO_OPTIONS = [
  { label: '满 300 减 50 不凑感觉亏了', impulse: true, roast: '全网 68% 的吃灰闲置都始于凑满减！省下的 100% 才是真赚到。' },
  { label: '买了它我就会开始自律/精致', impulse: true, roast: '典型的「装备前置幻觉」——先坚持一周再买也不迟！' },
  { label: '直播间喊只剩最后 3 单', impulse: true, roast: '明天同一时间还是最后 3 单，先冷静 10 分钟！' },
  { label: '每天高频刚需，已对比两周', impulse: false, roast: '' },
];

export const PublishModal: React.FC<PublishModalProps> = ({
  initialShell,
  initialTopicTag,
  onBackToPicker,
  onPublish,
  onAbortedWithClarity,
}) => {
  const [topicTag, setTopicTag] = useState<string>(initialTopicTag || '');
  const [theme, setTheme] = useState(() => ({
    index: Math.floor(Math.random() * SURFACES.length),
    random: true,
  }));
  const surfaceIdx = theme.index;

  const chooseRandomTheme = () => {
    const advance = 1 + Math.floor(Math.random() * (SURFACES.length - 1));
    setTheme((selected) => ({
      index: (selected.index + advance) % SURFACES.length,
      random: true,
    }));
  };
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState(initialShell === 'receipt' ? '1200' : '1680');
  const [category, setCategory] = useState('数码3C');
  const [story, setStory] = useState('');

  // PK fields
  const [optAName, setOptAName] = useState('二手富士 95 新');
  const [optAPrice, setOptAPrice] = useState('3299');
  const [optBName, setOptBName] = useState('先租周末试手感');
  const [optBPrice, setOptBPrice] = useState('180');

  // Receipt fields
  const [receiptUse, setReceiptUse] = useState('实际用途：放在阳台挂衣服');
  const [receiptStamp, setReceiptStamp] = useState('吃灰王者');

  // Upload & AI Sticker Cutout state
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [stickerized, setStickerized] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [polishing, setPolishing] = useState(false);

  // 15s Impulse Thermometer
  const [showThermo, setShowThermo] = useState(false);
  const [roastMsg, setRoastMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedUrl(URL.createObjectURL(file));
    setStickerized(false);
  };

  const handleRunStickerCutout = () => {
    if (!uploadedUrl) return;
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setStickerized(true);
    }, 600);
  };

  const handlePolish = () => {
    setPolishing(true);
    window.setTimeout(() => {
      const res = polishStoryDeterministic(title, story, price);
      setTitle(res.title);
      setStory(res.story);
      setPolishing(false);
    }, 450);
  };

  const buildAndEmitCard = () => {
    const numPrice = Number(price) || 999;
    const newCard: FeedCard = {
      id: `user-card-${Date.now()}`,
      type: initialShell,
      title:
        title.trim() ||
        (initialShell === 'pk'
          ? `${optAName} vs ${optBName}`
          : initialShell === 'receipt'
          ? '花钱买了个吃灰神器'
          : '纠结要不要入手这件好物'),
      subtitle:
        topicTag.trim() ||
        story.trim().slice(0, 28) ||
        `预算 ¥${numPrice.toLocaleString()}`,
      category,
      price: numPrice,
      statusLabel:
        initialShell === 'pk'
          ? `选哪个 · ¥${numPrice.toLocaleString()}`
          : initialShell === 'receipt'
          ? `旧账单 · ¥${numPrice.toLocaleString()}`
          : `求拆/准 · ¥${numPrice.toLocaleString()}`,
      surfaceColor: SURFACES[surfaceIdx].hex,
      stickerType: uploadedUrl
        ? 'custom'
        : initialShell === 'pk'
        ? 'camera'
        : initialShell === 'receipt'
        ? 'brush'
        : 'headphones',
      customImageUrl: uploadedUrl || undefined,
      customStickerized: stickerized,
      author: '晚风不打折',
      authorChar: '晚',
      authorBg: '#111318',
      story:
        topicTag.trim()
          ? `${topicTag.trim()} ${story.trim() || '晒一晒当年冲动下单、如今闲置吃灰的老物件！'}`
          : story.trim() || '观望了一段时间还是拿不准，大家帮我理性拍个板！',
      timeLeft: '刚刚发布',
      buyVotes: 1,
      skipVotes: 1,
      optionA:
        initialShell === 'pk'
          ? { name: optAName.trim() || '选项 A', price: Number(optAPrice) || 2499, tag: '一步到位', votes: 1 }
          : undefined,
      optionB:
        initialShell === 'pk'
          ? { name: optBName.trim() || '选项 B', price: Number(optBPrice) || 599, tag: '省钱平替', votes: 1 }
          : undefined,
      receiptDate: '2025.11.11',
      receiptActualUse: receiptUse,
      receiptStamp,
      resonateCount: 1,
      avatars: [{ char: '晚', bg: '#111318', text: '#FFFFFF' }],
      aiSummaryBuy: '刚刚发布，等待「准」派给出理由。',
      aiSummarySkip: '刚刚发布，等待「拆」派排查吃灰风险。',
      comments: [],
      authorUpdates: [],
      groupId: 'grp-headphones',
    };
    onPublish(newCard);
  };

  const handlePublishClick = () => {
    if (initialShell === 'wish') {
      setShowThermo(true);
      setRoastMsg(null);
    } else {
      buildAndEmitCard();
    }
  };

  return (
    <div
      style={{ backgroundColor: SURFACES[surfaceIdx].hex }}
      className="absolute inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-300"
    >
      <header className="relative flex h-[64px] shrink-0 items-center justify-center px-4">
        <button
          onClick={onBackToPicker}
          aria-label="返回类型选择"
          className="absolute left-4 grid size-10 place-items-center rounded-full bg-white/85 text-[#111318] active:scale-95"
        >
          <ChevronLeft className="size-5" strokeWidth={2.2} />
        </button>
        <h1 className="text-[15px] font-semibold text-[#111318]">{SHELL_TITLE[initialShell]}</h1>
      </header>

      {/* Scrollable Dedicated Publisher Body */}
      <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar px-5 pb-[calc(76px+env(safe-area-inset-bottom))] space-y-3.5">
        {/* Bespoke Top Visual Preview per Type */}
        {initialShell === 'wish' && (
          <div className="rounded-[24px] bg-white/65 backdrop-blur-sm p-4 flex flex-col items-center justify-center border border-white/80 relative overflow-hidden">
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            {uploadedUrl ? (
              <div className="relative flex flex-col items-center">
                <div className="relative">
                  <img
                    src={uploadedUrl}
                    alt="商品预览"
                    className={`w-32 h-32 object-cover transition-all duration-300 ${
                      stickerized
                        ? 'rounded-[22px] border-[6px] border-white shadow-[0_14px_26px_rgba(17,19,24,0.16)] -rotate-3'
                        : 'rounded-[16px]'
                    }`}
                  />
                  {scanning && (
                    <div className="absolute inset-0 rounded-[16px] overflow-hidden bg-[#111318]/20">
                      <div className="h-8 w-full bg-gradient-to-b from-transparent via-white/80 to-transparent animate-scan" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={handleRunStickerCutout}
                    disabled={scanning}
                    className="px-3.5 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium inline-flex items-center gap-1.5"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>{scanning ? '抠图描边中…' : stickerized ? '已生成贴纸' : 'AI 抠图贴纸'}</span>
                  </button>
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="px-3 py-1.5 rounded-full bg-white text-[#111318] text-[12px] font-medium"
                  >
                    换图
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center py-2 text-center">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-[#111318] shadow-xs mb-2 active:scale-95"
                >
                  <Upload className="w-5 h-5" strokeWidth={2} />
                </button>
                <div className="text-[13px] font-semibold text-[#111318]">上传商品图 · 一键 AI 贴纸</div>
                <div className="flex items-center gap-2 mt-2.5">
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium"
                  >
                    选照片
                  </button>
                  <button
                    onClick={() => {
                      setUploadedUrl('./stickers/camera.jpg');
                      setStickerized(false);
                    }}
                    className="px-3 py-1 rounded-full bg-white text-[#111318] text-[11px] font-medium"
                  >
                    用示例图
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {initialShell === 'pk' && (
          <div className="rounded-[24px] bg-white/75 backdrop-blur-sm p-4 border border-white/80">
            <div className={`mb-2 ${PREVIEW_LABEL_CLASS}`}>实时对比预览</div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[18px] bg-[#111318] text-white p-3.5 text-left">
                <span className="text-[10px] font-bold text-[#FFD21E]">选项 A</span>
                <div className="text-[14px] font-semibold mt-1 truncate">{optAName || '待输入'}</div>
                <div className="text-[18px] font-bold tabular-nums mt-1">¥{optAPrice || '0'}</div>
              </div>
              <div className="rounded-[18px] bg-white text-[#111318] p-3.5 text-left border border-black/8">
                <span className="text-[10px] font-bold text-[#F59E3F]">选项 B</span>
                <div className="text-[14px] font-semibold mt-1 truncate">{optBName || '待输入'}</div>
                <div className="text-[18px] font-bold tabular-nums mt-1">¥{optBPrice || '0'}</div>
              </div>
            </div>
          </div>
        )}

        {initialShell === 'receipt' && (
          <div className="py-3 flex justify-center">
            <div className="receipt-zig bg-white w-[240px] px-4 py-3.5 shadow-[0_14px_28px_rgba(17,19,24,0.10)] -rotate-2 relative">
              <div className="flex justify-between text-[10px] text-[#646A78] pb-1.5 border-b border-dashed border-[#E2E5EC]">
                <span>LIVE PREVIEW</span>
                <span>PAID</span>
              </div>
              <div className="py-2">
                <div className="text-[14px] font-semibold text-[#111318] truncate">
                  {title.trim() || '花钱买了个吃灰神器'}
                </div>
                <div className="text-[11px] text-[#646A78] mt-0.5 truncate">{receiptUse}</div>
              </div>
              <div className="flex justify-between items-baseline pt-1.5 border-t border-dashed border-[#E2E5EC]">
                <span className="text-[10px] text-[#646A78]">TOTAL</span>
                <span className="text-[16px] font-bold text-[#111318] tabular-nums">¥{price || '0'}.00</span>
              </div>
              <div className="absolute top-10 right-3 border-[1.5px] border-[#D94E3B] text-[#D94E3B] text-[10px] font-bold px-1.5 py-0.5 rounded rotate-[-12deg] bg-white/90">
                {receiptStamp || '吃灰王者'}
              </div>
            </div>
          </div>
        )}

        {/* Block 1: Core Fields */}
        <div className="rounded-[24px] bg-white p-4 space-y-3 shadow-[0_6px_20px_rgba(17,19,24,0.04)]">
          {initialShell === 'receipt' && topicTag && (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-[14px] bg-[#FFF6E5] border border-[#F2D39C]">
              <div className="min-w-0 flex items-center gap-1.5">
                <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#D98D32] text-white text-[10px] font-bold">
                  小编话题
                </span>
                <span className="text-[12px] font-bold text-[#9A5D12] truncate">{topicTag}</span>
              </div>
              <button
                type="button"
                onClick={() => setTopicTag('')}
                className="shrink-0 text-[11px] font-semibold text-[#B57B2C] hover:text-[#7D4B0C]"
              >
                移除
              </button>
            </div>
          )}

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              initialShell === 'pk'
                ? '写下纠结标题（如：微单买二手还是先租）'
                : initialShell === 'receipt'
                ? '写下离谱账单标题（如：1200 买刷鞋神器）'
                : '写下纠结标题（如：降噪耳机值得买吗）'
            }
            className="w-full text-[16px] font-semibold text-[#111318] placeholder:text-[#9AA0AE] bg-transparent border-b border-black/8 pb-2.5 focus:outline-none focus:border-[#111318]"
          />

          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#F4F5F8] px-3 py-2 rounded-[14px] flex-1">
              <span className="text-[12px] text-[#646A78]">金额</span>
              <span className="text-[13px] font-semibold text-[#111318]">¥</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-transparent text-[15px] font-semibold text-[#111318] tabular-nums focus:outline-none"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 px-3 rounded-[14px] bg-[#F4F5F8] text-[12px] font-medium text-[#111318] focus:outline-none"
            >
              <option>数码3C</option>
              <option>居家家电</option>
              <option>穿搭鞋服</option>
              <option>美妆个护</option>
              <option>送礼选品</option>
            </select>
          </div>

          {initialShell === 'pk' && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-[#F6F7FB] p-2.5 rounded-[14px] space-y-1.5">
                <input
                  value={optAName}
                  onChange={(e) => setOptAName(e.target.value)}
                  placeholder="选项 A 名称"
                  className="w-full bg-transparent text-[12px] font-medium focus:outline-none"
                />
                <input
                  type="number"
                  value={optAPrice}
                  onChange={(e) => setOptAPrice(e.target.value)}
                  placeholder="A 价格"
                  className="w-full bg-white px-2 py-1 rounded-[8px] text-[12px] tabular-nums focus:outline-none"
                />
              </div>
              <div className="bg-[#F6F7FB] p-2.5 rounded-[14px] space-y-1.5">
                <input
                  value={optBName}
                  onChange={(e) => setOptBName(e.target.value)}
                  placeholder="选项 B 名称"
                  className="w-full bg-transparent text-[12px] font-medium focus:outline-none"
                />
                <input
                  type="number"
                  value={optBPrice}
                  onChange={(e) => setOptBPrice(e.target.value)}
                  placeholder="B 价格"
                  className="w-full bg-white px-2 py-1 rounded-[8px] text-[12px] tabular-nums focus:outline-none"
                />
              </div>
            </div>
          )}

          {initialShell === 'receipt' && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              <input
                value={receiptUse}
                onChange={(e) => setReceiptUse(e.target.value)}
                placeholder="实际用途"
                className="col-span-2 bg-[#F6F7FB] px-3 py-2 rounded-[12px] text-[12px] focus:outline-none"
              />
              <input
                value={receiptStamp}
                onChange={(e) => setReceiptStamp(e.target.value)}
                placeholder="红章词"
                className="bg-[#F6F7FB] px-3 py-2 rounded-[12px] text-[12px] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Block 2: Story + AI Polish */}
        <div className="rounded-[24px] bg-white p-4 space-y-2.5 shadow-[0_6px_20px_rgba(17,19,24,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-[#111318]">@晚风不打折</span>
            <button
              onClick={handlePolish}
              disabled={polishing}
              className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium inline-flex items-center gap-1 active:scale-95 disabled:opacity-60"
            >
              <Sparkles className="w-3 h-3" />
              <span>{polishing ? '润色中…' : 'AI 润色'}</span>
            </button>
          </div>
          <textarea
            rows={3}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="补充背景故事..."
            className="w-full text-[14px] leading-[1.55] text-[#111318] placeholder:text-[#9AA0AE] bg-transparent focus:outline-none resize-none"
          />
        </div>

        <section
          aria-labelledby="theme-title"
          className="rounded-[24px] bg-white p-4 shadow-[0_6px_20px_rgba(17,19,24,0.04)]"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="theme-title" className={PREVIEW_LABEL_CLASS}>主题色</h2>
            <p role="status" className="text-[11px] text-[#646A78]">
              {SURFACES[surfaceIdx].name}
            </p>
          </div>
          <div
            role="group"
            aria-label="选择主题色"
            className="no-scrollbar -mx-1 mt-1.5 flex snap-x snap-proximity gap-2.5 overflow-x-auto overscroll-x-contain scroll-pl-1 px-1 py-1.5"
          >
            <button
              type="button"
              onClick={chooseRandomTheme}
              aria-label="随机主题色"
              aria-pressed={theme.random}
              className="group/color grid size-12 shrink-0 snap-start place-items-center rounded-full outline-offset-2"
            >
              <span className={`grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#111318] transition-transform group-active/color:scale-95 sm:size-10 ${
                theme.random ? 'ring-2 ring-[#111318] ring-offset-2 ring-offset-white' : 'border border-black/10'
              }`}>
                <Shuffle className="size-[17px]" aria-hidden="true" />
              </span>
            </button>
            {SURFACES.map((surface, index) => {
              const selected = !theme.random && index === surfaceIdx;
              return (
                <button
                  key={surface.hex}
                  type="button"
                  aria-label={surface.name}
                  aria-pressed={selected}
                  onClick={() => setTheme({ index, random: false })}
                  className="group/color grid size-12 shrink-0 snap-start place-items-center rounded-full outline-offset-2"
                >
                  <span
                    style={{ backgroundColor: surface.hex }}
                    className={`grid size-9 shrink-0 place-items-center rounded-full transition-transform group-active/color:scale-95 sm:size-10 ${
                      selected ? 'ring-2 ring-[#111318] ring-offset-2 ring-offset-white' : 'border border-black/12 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7)]'
                    }`}
                  >
                    {selected && <Check aria-hidden="true" className="size-4 text-[#111318]" strokeWidth={2.5} />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <footer className="pointer-events-none absolute inset-x-8 bottom-[calc(14px+env(safe-area-inset-bottom))] z-10">
        <button
          type="button"
          onClick={handlePublishClick}
          className="pointer-events-auto h-[50px] w-full rounded-full bg-[#111318] text-[15px] font-semibold text-white shadow-[0_3px_0_#333640] transition-[transform,box-shadow] duration-100 active:translate-y-[2px] active:shadow-[0_1px_0_#333640] motion-reduce:transition-none"
        >
          发布拆签
        </button>
      </footer>

      {/* Optional 15s Impulse Thermometer (Only on 'wish') */}
      {showThermo && (
        <div className="absolute inset-0 z-50 bg-[#111318]/45 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-[28px] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-[#111318]">15 秒冲动体温计</span>
              <button onClick={buildAndEmitCard} className="text-[12px] font-medium text-[#646A78]">
                跳过
              </button>
            </div>

            {roastMsg ? (
              <div className="rounded-[20px] bg-[#FCEFE4] p-4 space-y-3 animate-shake">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111318]">
                  <AlertTriangle className="w-4 h-4 text-[#F59E3F]" />
                  <span>命中经典冲动话术</span>
                </div>
                <p className="text-[13px] leading-[1.55] text-[#111318]/85">{roastMsg}</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => onAbortedWithClarity(Number(price) || 1680)}
                    className="h-11 rounded-full bg-[#111318] text-white text-[12px] font-medium"
                  >
                    清醒不买了 (+30)
                  </button>
                  <button
                    onClick={buildAndEmitCard}
                    className="h-11 rounded-full bg-white text-[#111318] text-[12px] font-medium border border-black/10"
                  >
                    还是要发
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {THERMO_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => {
                      if (opt.impulse) setRoastMsg(opt.roast);
                      else buildAndEmitCard();
                    }}
                    className="w-full text-left px-4 py-3 rounded-[16px] bg-[#F4F5F8] hover:bg-[#EBF0FC] text-[13px] font-medium text-[#111318] transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
