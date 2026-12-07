import React, { useRef, useState } from 'react';
import { X, Sparkles, Upload, Wand2, Palette, AlertTriangle } from 'lucide-react';
import { FeedCard } from '../types';
import { polishStoryDeterministic } from '../utils/scoring';

interface PublishModalProps {
  onClose: () => void;
  onPublish: (card: FeedCard) => void;
  onAbortedWithClarity: (savedAmount: number) => void;
}

const SURFACES = [
  { name: '柔雾天蓝', hex: '#EBF0FC' },
  { name: '柔雾薰衣草', hex: '#F2EEFA' },
  { name: '柔雾暖米', hex: '#F6F4EF' },
  { name: '柔雾暖杏', hex: '#FCEFE4' },
];

const THERMO_OPTIONS = [
  { label: '满 300 减 50 不凑感觉亏了', impulse: true, roast: '全网 68% 的吃灰闲置都始于凑满减！省下的 100% 才是真赚到。' },
  { label: '买了它我就会开始自律/精致', impulse: true, roast: '典型的「装备前置幻觉」——先坚持一周再买也不迟！' },
  { label: '直播间喊只剩最后 3 单', impulse: true, roast: '明天同一时间还是最后 3 单，先冷静 10 分钟！' },
  { label: '每天高频刚需，已对比两周', impulse: false, roast: '' },
];

export const PublishModal: React.FC<PublishModalProps> = ({
  onClose,
  onPublish,
  onAbortedWithClarity,
}) => {
  const [surfaceIdx, setSurfaceIdx] = useState(1);
  const [postShell, setPostShell] = useState<'wish' | 'pk' | 'receipt'>('wish');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('1680');
  const [category, setCategory] = useState('数码3C');
  const [story, setStory] = useState('');

  // PK fields
  const [optAName, setOptAName] = useState('');
  const [optAPrice, setOptAPrice] = useState('2499');
  const [optBName, setOptBName] = useState('');
  const [optBPrice, setOptBPrice] = useState('599');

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
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setStickerized(false);
  };

  const handleUseDemoSample = (sampleUrl: string) => {
    setUploadedUrl(sampleUrl);
    setStickerized(false);
  };

  const handleRunStickerCutout = () => {
    if (!uploadedUrl) return;
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setStickerized(true);
    }, 650);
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
      type: postShell,
      title: title.trim() || '纠结要不要入手这件好物',
      subtitle:
        story.trim().slice(0, 32) ||
        `预算 ¥${numPrice.toLocaleString()} · 求各位理智判官帮拍板`,
      category,
      price: numPrice,
      statusLabel:
        postShell === 'pk'
          ? `选哪个 PK · 预算 ¥${numPrice.toLocaleString()}`
          : postShell === 'receipt'
          ? `离谱旧账单 · ¥${numPrice.toLocaleString()}`
          : `纠结中 · ¥${numPrice.toLocaleString()}`,
      surfaceColor: SURFACES[surfaceIdx].hex,
      stickerType: uploadedUrl
        ? 'custom'
        : postShell === 'pk'
        ? 'camera'
        : postShell === 'receipt'
        ? 'brush'
        : 'headphones',
      customImageUrl: uploadedUrl || undefined,
      customStickerized: stickerized,
      author: '晚风不打折',
      authorChar: '晚',
      authorBg: '#111318',
      story: story.trim() || '观望了一段时间还是拿不准，大家帮我理性分析一下值不值得买！',
      timeLeft: '刚刚发布 · 24 小时截止',
      buyVotes: 1,
      skipVotes: 1,
      optionA:
        postShell === 'pk'
          ? { name: optAName.trim() || '一步到位旗舰款', price: Number(optAPrice) || 2499, tag: '省心保值', votes: 1 }
          : undefined,
      optionB:
        postShell === 'pk'
          ? { name: optBName.trim() || '高性价比平替款', price: Number(optBPrice) || 599, tag: '预算友好', votes: 1 }
          : undefined,
      receiptDate: '2025.11.11',
      receiptActualUse: receiptUse,
      receiptStamp,
      resonateCount: 1,
      avatars: [{ char: '晚', bg: '#111318', text: '#FFFFFF' }],
      aiSummaryBuy: '刚刚发布，等待更多支持派判官给出实用场景论据。',
      aiSummarySkip: '刚刚发布，等待冷面拔草官为你排查潜在吃灰风险。',
      comments: [],
      authorUpdates: [],
      groupId: 'grp-headphones',
    };
    onPublish(newCard);
  };

  const handlePublishClick = () => {
    if (postShell === 'wish') {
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
      {/* Top Action Bar */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
        <button
          onClick={onClose}
          aria-label="取消发布"
          className="w-10 h-10 rounded-full bg-white/85 flex items-center justify-center text-[#111318]"
        >
          <X className="w-5 h-5" strokeWidth={2} />
        </button>
        <button
          onClick={() => setSurfaceIdx((i) => (i + 1) % SURFACES.length)}
          className="px-3.5 py-2 rounded-full bg-white/85 text-[#111318] text-[12px] font-medium inline-flex items-center gap-1.5 shadow-xs active:scale-95"
        >
          <Palette className="w-3.5 h-3.5" strokeWidth={2} />
          <span>切换氛围底色</span>
        </button>
        <button
          onClick={handlePublishClick}
          className="px-5 h-10 rounded-full bg-[#111318] text-white text-[13px] font-semibold active:scale-95"
        >
          发布
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-6 space-y-3.5">
        {/* Upload & AI Sticker Cutout Canvas */}
        <div className="rounded-[24px] bg-white/60 backdrop-blur-sm p-4 flex flex-col items-center justify-center border border-white/80 relative overflow-hidden">
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          {uploadedUrl ? (
            <div className="relative flex flex-col items-center">
              <div className="relative">
                <img
                  src={uploadedUrl}
                  alt="上传的商品预览"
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
                {stickerized && (
                  <span className="absolute -bottom-2 -right-2 bg-[#111318] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums">
                    ¥{price || '0'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-3.5">
                <button
                  onClick={handleRunStickerCutout}
                  disabled={scanning}
                  className="px-3.5 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium inline-flex items-center gap-1.5"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{scanning ? 'AI 抠图描边中…' : stickerized ? '已生成白边贴纸' : 'AI 抠图生成白边贴纸'}</span>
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
              <div className="text-[13px] font-semibold text-[#111318]">上传商品图 · 一键 AI 抠图白边贴纸</div>
              <div className="flex items-center gap-2 mt-2.5">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="px-3 py-1 rounded-full bg-[#111318] text-white text-[11px] font-medium"
                >
                  从相册选择
                </button>
                <button
                  onClick={() => handleUseDemoSample('./stickers/camera.jpg')}
                  className="px-3 py-1 rounded-full bg-white text-[#111318] text-[11px] font-medium"
                >
                  试玩微单示例
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Block 1: Stacked White Form Card (Decision Shell + Title + Price) */}
        <div className="rounded-[24px] bg-white p-4 space-y-3 shadow-[0_6px_20px_rgba(17,19,24,0.04)]">
          {/* 3 Decision Shells */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#F4F5F8] p-1 rounded-full">
            {(
              [
                ['wish', '买不买'],
                ['pk', '选哪个 PK'],
                ['receipt', '离谱旧账单'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setPostShell(k)}
                className={`py-1.5 rounded-full text-[12px] font-medium transition-colors ${
                  postShell === k ? 'bg-[#111318] text-white' : 'text-[#646A78]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="写下你的消费纠结标题（如：降噪耳机值得买吗）"
            className="w-full text-[16px] font-semibold text-[#111318] placeholder:text-[#9AA0AE] bg-transparent border-b border-black/8 pb-2.5 focus:outline-none focus:border-[#111318]"
          />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-[#F4F5F8] px-3 py-2 rounded-[14px] flex-1">
              <span className="text-[12px] text-[#646A78]">涉及金额</span>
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

          {postShell === 'pk' && (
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

          {postShell === 'receipt' && (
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
                placeholder="印章词"
                className="bg-[#F6F7FB] px-3 py-2 rounded-[12px] text-[12px] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Block 2: Initiator + Story + AI Polish */}
        <div className="rounded-[24px] bg-white p-4 space-y-2.5 shadow-[0_6px_20px_rgba(17,19,24,0.04)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#111318] text-white flex items-center justify-center text-[11px] font-semibold">
                晚
              </div>
              <span className="text-[12px] font-semibold text-[#111318]">由 @晚风不打折 发起</span>
            </div>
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
            placeholder="补充纠结背景故事，越具体判官越能帮你算出性价比..."
            className="w-full text-[14px] leading-[1.55] text-[#111318] placeholder:text-[#9AA0AE] bg-transparent focus:outline-none resize-none"
          />
        </div>
      </div>

      {/* Optional 15s Impulse Thermometer Sheet */}
      {showThermo && (
        <div className="absolute inset-0 z-50 bg-[#111318]/45 backdrop-blur-xs flex flex-col justify-end">
          <div className="bg-white rounded-t-[28px] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-[#111318]">下单前 15 秒冲动体温计</span>
              <button
                onClick={buildAndEmitCard}
                className="text-[12px] font-medium text-[#646A78]"
              >
                跳过直接发
              </button>
            </div>

            {roastMsg ? (
              <div className="rounded-[20px] bg-[#FCEFE4] p-4 space-y-3 animate-shake">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#111318]">
                  <AlertTriangle className="w-4 h-4 text-[#F59E3F]" />
                  <span>Too Clever · 命中经典冲动话术</span>
                </div>
                <p className="text-[13px] leading-[1.55] text-[#111318]/85">{roastMsg}</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => onAbortedWithClarity(Number(price) || 1680)}
                    className="h-11 rounded-full bg-[#111318] text-white text-[12px] font-medium"
                  >
                    清醒了，不买了 (+30)
                  </button>
                  <button
                    onClick={buildAndEmitCard}
                    className="h-11 rounded-full bg-white text-[#111318] text-[12px] font-medium border border-black/10"
                  >
                    还是要发给判官审
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-[13px] text-[#646A78]">让你最心动的一个理由是？</p>
                <div className="space-y-2">
                  {THERMO_OPTIONS.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => {
                        if (opt.impulse) {
                          setRoastMsg(opt.roast);
                        } else {
                          buildAndEmitCard();
                        }
                      }}
                      className="w-full text-left px-4 py-3 rounded-[16px] bg-[#F4F5F8] hover:bg-[#EBF0FC] text-[13px] font-medium text-[#111318] transition-colors"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
