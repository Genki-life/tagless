import React from 'react';
import { X } from 'lucide-react';
import { PastAuditIssue } from '../data/dailyAuditData';

interface PastAuditDetailModalProps {
  issue: PastAuditIssue;
  onClose: () => void;
}

function getRankEmoji(rankTitle?: string): string {
  if (!rankTitle) return '🏷️';
  if (rankTitle.includes('价格屠夫')) return '🔪';
  if (rankTitle.includes('深海挑货官')) return '🦞';
  if (rankTitle.includes('人间清醒')) return '🧊';
  return '🐟';
}

const ScoreDistributionSvg: React.FC<{ totalPoints: number; beatPct: number }> = ({ totalPoints, beatPct }) => {
  const clamped = Math.max(8, Math.min(96, beatPct));
  const markerX = 24 + ((clamped - 5) / 95) * 252;
  const sigma = 46;
  const bellY = (x: number) => {
    const z = (x - 150) / sigma;
    return 82 - 58 * Math.exp(-0.5 * z * z);
  };
  const markerY = bellY(markerX);

  const pts: string[] = [];
  for (let x = 16; x <= 284; x += 4) {
    pts.push(`${x === 16 ? 'M' : 'L'} ${x} ${bellY(x).toFixed(1)}`);
  }
  const strokePath = pts.join(' ');
  const fillPath = `${strokePath} L 284 84 L 16 84 Z`;

  return (
    <div className="w-full pt-1">
      <svg viewBox="0 0 300 102" className="w-full h-auto overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="pastBellFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5358D6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#5358D6" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <line x1="16" y1="84" x2="284" y2="84" stroke="#DFE2F0" strokeWidth="1.5" />
        <path d={fillPath} fill="url(#pastBellFill)" />
        <path d={strokePath} fill="none" stroke="#5358D6" strokeWidth="2.2" strokeLinecap="round" />

        <line
          x1={markerX}
          y1={markerY}
          x2={markerX}
          y2="84"
          stroke="#5358D6"
          strokeWidth="1.6"
          strokeDasharray="3 2.5"
        />
        <circle cx={markerX} cy={markerY} r="4.5" fill="#5358D6" stroke="#FFFFFF" strokeWidth="2" />

        <g transform={`translate(${Math.max(44, Math.min(256, markerX))}, ${Math.max(12, markerY - 14)})`}>
          <rect x="-32" y="-10" width="64" height="17" rx="8.5" fill="#5358D6" />
          <text
            x="0"
            y="1.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
          >
            我 {totalPoints}
          </text>
        </g>

        <text x="20" y="97" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace">
          0
        </text>
        <text x="96" y="97" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">
          150
        </text>
        <text x="180" y="97" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">
          300
        </text>
        <text x="280" y="97" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="end">
          420+
        </text>
      </svg>
    </div>
  );
};

export const PastAuditDetailModal: React.FC<PastAuditDetailModalProps> = ({ issue, onClose }) => {
  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-[75] bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[358px] max-h-[86%] rounded-[28px] bg-[#FAFAFC] border border-white shadow-[0_24px_60px_rgba(16,18,48,0.28)] flex flex-col overflow-hidden"
      >
        {/* Clean Minimal Header */}
        <div className="bg-white px-5 py-3.5 border-b border-[#EFEFF5] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#646A78]">
                #{issue.issueNo} · {issue.dateLabel}
              </span>
              <span className="text-[11px] text-[#8E94A4] tabular-nums">{issue.participantsText}</span>
            </div>
            <div className="font-display text-[16px] font-black text-[#0D0E12] mt-0.5 truncate">
              {issue.participated ? '这期我的战绩和答案' : '这期题目和答案'}
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="关闭"
            className="w-8 h-8 rounded-full bg-[#F4F5F8] hover:bg-[#EAECEF] text-[#0D0E12] flex items-center justify-center shrink-0 active:scale-90 transition-transform"
          >
            <X className="w-4 h-4" strokeWidth={2.3} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          {/* Participated Top Score Summary */}
          {issue.participated && typeof issue.totalPoints === 'number' ? (
            <div className="rounded-[22px] bg-white p-4 space-y-3 shadow-[0_4px_16px_rgba(17,19,24,0.04)]">
              <div className="flex items-end justify-between gap-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-[34px] font-black text-[#5358D6] tabular-nums leading-none">
                    {issue.totalPoints}
                  </span>
                  <span className="text-[13px] font-bold text-[#8E94A4]">PTS</span>
                </div>
                <div className="text-right">
                  <div className="text-[12px] font-extrabold text-[#181B32]">
                    {getRankEmoji(issue.rankTitle)} {issue.rankTitle}
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#34A873] tabular-nums mt-0.5">
                    超过 {issue.beatPct}% 的人
                  </div>
                </div>
              </div>

              <ScoreDistributionSvg totalPoints={issue.totalPoints} beatPct={issue.beatPct || 50} />

              <div className="grid grid-cols-5 gap-1.5 pt-0.5">
                {issue.questions.map((q) => {
                  const pts = q.myPoints ?? 0;
                  const blockBg =
                    pts >= 85
                      ? 'bg-[#34A873] text-white'
                      : pts >= 45
                      ? 'bg-[#5358D6] text-white'
                      : pts >= 15
                      ? 'bg-[#F59E0B] text-white'
                      : 'bg-[#ECEEF4] text-[#646A78]';
                  return (
                    <div
                      key={q.qIndex}
                      className={`rounded-[9px] py-1.5 flex flex-col items-center justify-center leading-tight ${blockBg}`}
                    >
                      <span className="font-mono text-[9.5px] font-bold opacity-90">Q{q.qIndex + 1}</span>
                      <span className="font-mono text-[10.5px] font-black tabular-nums mt-0.5">+{pts}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="px-1 text-[12px] font-medium text-[#646A78]">
              这期没赶上，下面 5 题直接看参考答案和买手避坑点。
            </div>
          )}

          {/* 5 Questions Plain-Talk List */}
          <div className="space-y-2.5">
            {issue.questions.map((q) => (
              <div
                key={q.qIndex}
                className="rounded-[20px] bg-white p-4 space-y-2.5 shadow-[0_2px_10px_rgba(17,19,24,0.03)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span>{q.icon}</span>
                    <span className="font-mono text-[11px] font-bold text-[#8E94A4]">Q{q.qIndex + 1}</span>
                    <span className="font-display text-[13.5px] font-extrabold text-[#0D0E12] truncate">
                      {q.shortTitle}
                    </span>
                  </div>
                  {issue.participated && typeof q.myPoints === 'number' && (
                    <span className="shrink-0 font-mono text-[12px] font-black text-[#5358D6] tabular-nums">
                      +{q.myPoints}
                    </span>
                  )}
                </div>

                <p className="text-[12.5px] text-[#3C415C] leading-snug">{q.prompt}</p>

                {/* Participated: My Answer */}
                {issue.participated && q.myAnswer && (
                  <div className="flex items-baseline justify-between gap-2 text-[12px] pt-0.5">
                    <span className="text-[#2E3250] font-semibold">
                      <span className="text-[#8E94A4] font-normal">我的选择：</span>
                      {q.myAnswer}
                    </span>
                    {q.myBadge && (
                      <span className="shrink-0 text-[10.5px] font-bold text-[#5358D6]">{q.myBadge}</span>
                    )}
                  </div>
                )}

                {/* Reference Answer */}
                <div className="text-[12px] text-[#181B32] leading-relaxed border-t border-[#F2F3F7] pt-2">
                  <span className="text-[#8E94A4]">参考答案：</span>
                  <span className="font-medium">{q.standardAnswer}</span>
                </div>

                {/* Answer Examples */}
                <div className="flex flex-wrap gap-1.5">
                  {q.answerExamples.map((ex) => (
                    <span
                      key={ex}
                      className="px-2 py-0.5 rounded-full bg-[#F4F5F9] text-[10.5px] font-semibold text-[#3C415C]"
                    >
                      {ex}
                    </span>
                  ))}
                </div>

                {/* Plain-Talk Buyer Tip */}
                <p className="text-[11.5px] text-[#5358D6] leading-relaxed">
                  💡 {q.globalStats}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
