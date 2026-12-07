import React from 'react';
import { X, Copy, MessageCircle, PlusCircle, Check } from 'lucide-react';
import { RarityResult } from '../types';
import { BellCurveSvg } from './BellCurveSvg';

interface ScorecardModalProps {
  result: RarityResult;
  onClose: () => void;
  onCopyEmoji: () => void;
  onNominate: () => void;
  onOpenMatchChat: (name: string) => void;
}

export const ScorecardModal: React.FC<ScorecardModalProps> = ({
  result,
  onClose,
  onCopyEmoji,
  onNominate,
  onOpenMatchChat,
}) => {
  return (
    <div className="absolute inset-0 z-50 bg-[#111318]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full bg-white rounded-[30px] p-5 shadow-[0_24px_60px_rgba(17,19,24,0.22)] max-h-[92%] overflow-y-auto no-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-[15px] font-semibold text-[#111318]">零剧透深海战绩卡</span>
          <button
            onClick={onClose}
            aria-label="关闭战绩卡"
            className="w-9 h-9 rounded-full bg-[#F4F5F8] flex items-center justify-center text-[#111318]"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Spoiler-Free Poster Card (ZERO prompt / answer text inside!) */}
        <div
          className={`rounded-[24px] bg-[#EBF0FC] p-5 ${result.tier === 'too_clever' ? 'animate-shake' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-[#111318] text-white text-[11px] font-semibold tabular-nums">
              {result.percentileText}
            </span>
            <span className="text-[12px] font-semibold text-[#111318]/75">潜流购物深潜 #042</span>
          </div>

          <div className="mt-3 mb-2 flex items-baseline gap-2">
            <span className="text-[30px] font-semibold tracking-[-0.03em] text-[#111318] tabular-nums leading-none">
              {result.depthMeters.toLocaleString()}m
            </span>
            <span className="text-[14px] font-semibold text-[#111318]/75">{result.rankTitle}</span>
          </div>

          <BellCurveSvg
            percentileNum={result.percentileNum}
            depthMeters={result.depthMeters}
            percentileText={result.percentileText}
          />

          <div className="mt-3 pt-2.5 border-t border-black/8 flex items-center justify-between text-[11px] text-[#111318]/65">
            <span>档位：{result.badge}</span>
            <span>deepchoice.app/#invite</span>
          </div>
        </div>

        {/* Nominate unlisted answer (anti-Expert Curse) */}
        {result.canNominate && (
          <button
            onClick={onNominate}
            disabled={result.nominated}
            className="mt-3 w-full py-2.5 px-4 rounded-[16px] bg-[#FCEFE4] text-[#111318] text-[12px] font-medium flex items-center justify-between disabled:opacity-70"
          >
            <span>冷门好答案未入库？提名审核通过补 +50 清醒值</span>
            {result.nominated ? (
              <span className="inline-flex items-center gap-1 font-semibold">
                <Check className="w-3.5 h-3.5" /> 已提名
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold">
                <PlusCircle className="w-3.5 h-3.5" /> 一键提名
              </span>
            )}
          </button>
        )}

        {/* Copy Spoiler-Free Emoji String */}
        <button
          onClick={onCopyEmoji}
          className="mt-3.5 w-full h-11 rounded-full bg-[#111318] text-white text-[13px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
        >
          <Copy className="w-4 h-4" strokeWidth={2} />
          <span>复制零剧透战绩串</span>
        </button>

        {/* Immediate 1v1 Match Funnel */}
        <div className="mt-4 pt-4 border-t border-black/6">
          <div className="text-[12px] font-semibold text-[#111318] mb-2.5">
            全网仅少数人和你想到了一块
          </div>
          <div className="space-y-2">
            {[
              { name: '林小满', char: '满', bg: '#98B5FF', match: '96% 脑回路重合', note: '同写防吃灰小家电深海答案' },
              { name: '冷面阿哲', char: '哲', bg: '#111318', text: '#FFFFFF', match: '性格互补拔草官', note: '历史帮省 ¥18,600' },
            ].map((m) => (
              <div
                key={m.name}
                className="flex items-center justify-between p-3 rounded-[18px] bg-[#F6F7FB]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    style={{ backgroundColor: m.bg, color: m.text || '#111318' }}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-semibold shrink-0"
                  >
                    {m.char}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-semibold text-[#111318]">{m.name}</span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white text-[#111318]">
                        {m.match}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#646A78] truncate mt-0.5">{m.note}</p>
                  </div>
                </div>
                <button
                  onClick={() => onOpenMatchChat(m.name)}
                  className="shrink-0 ml-2 px-3 py-1.5 rounded-full bg-[#111318] text-white text-[12px] font-medium inline-flex items-center gap-1 active:scale-95"
                >
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>聊聊</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
