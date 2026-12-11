import React from 'react';
import { X, Users, CheckCircle2, BookOpen } from 'lucide-react';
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
  // Map beatPct (5..98) cleanly onto x: 24..276
  const clamped = Math.max(8, Math.min(96, beatPct));
  const markerX = 24 + ((clamped - 5) / 95) * 252;
  const sigma = 46;
  const bellY = (x: number) => {
    const z = (x - 150) / sigma;
    return 86 - 62 * Math.exp(-0.5 * z * z);
  };
  const markerY = bellY(markerX);

  const pts: string[] = [];
  for (let x = 16; x <= 284; x += 4) {
    pts.push(`${x === 16 ? 'M' : 'L'} ${x} ${bellY(x).toFixed(1)}`);
  }
  const strokePath = pts.join(' ');
  const fillPath = `${strokePath} L 284 88 L 16 88 Z`;

  return (
    <div className="w-full pt-1">
      <svg viewBox="0 0 300 108" className="w-full h-auto overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id="pastBellFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5358D6" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#5358D6" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Baseline ruler */}
        <line x1="16" y1="88" x2="284" y2="88" stroke="#D8DCF0" strokeWidth="1.5" />
        {/* Curve area & stroke */}
        <path d={fillPath} fill="url(#pastBellFill)" />
        <path d={strokePath} fill="none" stroke="#5358D6" strokeWidth="2.2" strokeLinecap="round" />

        {/* Vertical position marker */}
        <line
          x1={markerX}
          y1={markerY}
          x2={markerX}
          y2="88"
          stroke="#5358D6"
          strokeWidth="1.8"
          strokeDasharray="3 2.5"
        />
        <circle cx={markerX} cy={markerY} r="4.5" fill="#5358D6" stroke="#FFFFFF" strokeWidth="2" />

        {/* Marker pill label */}
        <g transform={`translate(${Math.max(46, Math.min(254, markerX))}, ${Math.max(12, markerY - 14)})`}>
          <rect x="-36" y="-11" width="72" height="18" rx="9" fill="#5358D6" />
          <text
            x="0"
            y="1.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="700"
            fontFamily="ui-monospace, monospace"
          >
            你 · {totalPoints}
          </text>
        </g>

        {/* Score scale ticks */}
        <text x="20" y="102" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace">
          0
        </text>
        <text x="96" y="102" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">
          150
        </text>
        <text x="180" y="102" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="middle">
          300
        </text>
        <text x="280" y="102" fill="#8E94A4" fontSize="9" fontFamily="ui-monospace, monospace" textAnchor="end">
          420+ PTS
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
        className="w-full max-w-[358px] max-h-[86%] rounded-[28px] bg-[#F8F9FD] border border-white shadow-[0_24px_60px_rgba(16,18,48,0.32)] flex flex-col overflow-hidden"
      >
        {/* Sticky Top Header */}
        <div className="bg-white px-5 py-3.5 border-b border-[#ECEEF6] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] font-extrabold text-[#5358D6] tracking-wider">
                TAGLESS #{issue.issueNo} · {issue.dateLabel}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  issue.participated
                    ? 'bg-[#EEF0FF] text-[#5358D6]'
                    : 'bg-[#F3F4F6] text-[#646A78]'
                }`}
              >
                {issue.participated ? '已参与' : '未参与'}
              </span>
            </div>
            <div className="font-display text-[15px] font-black text-[#0D0E12] mt-0.5 truncate">
              {issue.participated ? '往期战绩与题库复盘' : '往期题库复盘 · 未参与该局'}
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="关闭往期复盘"
            className="w-8 h-8 rounded-full bg-[#F5F5F7] hover:bg-[#EAECEF] text-[#0D0E12] flex items-center justify-center shrink-0 active:scale-90 transition-transform"
          >
            <X className="w-4 h-4" strokeWidth={2.3} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3.5">
          {/* UPPER HALF: Participated Personal Score & Global Bell-Curve Distribution */}
          {issue.participated && typeof issue.totalPoints === 'number' && (
            <div className="rounded-[22px] bg-white border border-[#E8EBF5] p-4 space-y-3 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[#646A78]">我的当期总分</div>
                  <div className="font-display text-[32px] font-black text-[#5358D6] tabular-nums leading-none mt-0.5">
                    {issue.totalPoints}
                    <span className="text-[13px] font-bold text-[#8E94A4] ml-1">PTS</span>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEF0FF] text-[#2E4DA7] text-[11px] font-extrabold">
                    {getRankEmoji(issue.rankTitle)} {issue.rankTitle}
                  </span>
                  <div className="text-[11px] font-semibold text-[#34A873] tabular-nums">
                    超越全网 {issue.beatPct}% 买手
                  </div>
                </div>
              </div>

              {/* Global Distribution Curve + Marker */}
              <div className="rounded-[16px] bg-[#F7F8FC] px-3 pt-2 pb-1.5 border border-[#ECEEF8]">
                <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#646A78]">
                  <span>全网得分分布标尺</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="w-3 h-3" />
                    {issue.participantsText}
                  </span>
                </div>
                <ScoreDistributionSvg totalPoints={issue.totalPoints} beatPct={issue.beatPct || 50} />
              </div>

              {/* 5-Question Color Score Row */}
              <div className="grid grid-cols-5 gap-1.5">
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
                      className={`rounded-[9px] py-1.5 px-1 flex flex-col items-center justify-center leading-tight ${blockBg}`}
                    >
                      <span className="font-mono text-[9.5px] font-bold opacity-90">Q{q.qIndex + 1}</span>
                      <span className="font-mono text-[10.5px] font-black tabular-nums mt-0.5">+{pts}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Unparticipated Banner */}
          {!issue.participated && (
            <div className="rounded-[18px] bg-white border border-[#E8EBF5] px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#EEF0FF] text-[#5358D6] flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-extrabold text-[#0D0E12]">未参与该期验货</div>
                  <div className="text-[11px] text-[#646A78] truncate">已解锁全部 5 题标准答案与避坑示例</div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#646A78] shrink-0 tabular-nums">
                {issue.participantsText}
              </span>
            </div>
          )}

          {/* LOWER HALF: All 5 Questions Detailed Review & Answer Examples */}
          <div className="space-y-2.5">
            <div className="px-1 flex items-center justify-between">
              <span className="font-display text-[13px] font-extrabold text-[#0D0E12]">全部 5 题数据与答案示例</span>
              <span className="text-[11px] text-[#7A8099]">Q1 – Q5</span>
            </div>

            {issue.questions.map((q) => (
              <div
                key={q.qIndex}
                className="rounded-[20px] bg-white border border-[#E8EBF5] p-3.5 space-y-2 shadow-2xs"
              >
                {/* Question Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span>{q.icon}</span>
                    <span className="font-mono text-[11px] font-extrabold text-[#5358D6]">Q{q.qIndex + 1}</span>
                    <span className="font-display text-[13px] font-extrabold text-[#0D0E12] truncate">
                      {q.shortTitle}
                    </span>
                  </div>
                  {issue.participated && typeof q.myPoints === 'number' && (
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[10.5px] font-extrabold tabular-nums ${
                        q.myPoints >= 60
                          ? 'bg-[#ECFDF5] text-[#059669]'
                          : q.myPoints > 0
                          ? 'bg-[#EEF0FF] text-[#5358D6]'
                          : 'bg-[#FEE2E2] text-[#DC2626]'
                      }`}
                    >
                      +{q.myPoints} PTS
                    </span>
                  )}
                </div>

                {/* Prompt */}
                <p className="text-[12px] text-[#3C415C] leading-relaxed">{q.prompt}</p>

                {/* My Answer Row (ONLY when participated === true) */}
                {issue.participated && q.myAnswer && (
                  <div className="rounded-[12px] bg-[#EEF0FF]/75 border border-[#5358D6]/15 px-3 py-2 flex items-center justify-between gap-2 text-[11.5px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5358D6] shrink-0" />
                      <span className="font-semibold text-[#2E3250] truncate">我的作答：{q.myAnswer}</span>
                    </div>
                    {q.myBadge && (
                      <span className="shrink-0 text-[10px] font-bold text-[#5358D6]">{q.myBadge}</span>
                    )}
                  </div>
                )}

                {/* Standard Answer & Scoring Rule */}
                <div className="rounded-[12px] bg-[#F7F8FC] px-3 py-2 space-y-1 text-[11.5px]">
                  <div className="text-[#181B32] leading-snug">
                    <span className="font-bold text-[#646A78]">标准答案：</span>
                    {q.standardAnswer}
                  </div>
                  <div className="text-[#555A70] leading-snug">
                    <span className="font-bold text-[#646A78]">计分规则：</span>
                    {q.scoringRule}
                  </div>
                  <div className="text-[#5358D6] font-medium leading-snug">
                    <span className="font-bold text-[#646A78]">全网数据：</span>
                    {q.globalStats}
                  </div>
                </div>

                {/* Answer Examples Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10.5px] font-bold text-[#7A8099]">答案示例：</span>
                  {q.answerExamples.map((ex) => (
                    <span
                      key={ex}
                      className="px-2 py-0.5 rounded-full bg-[#F5F6FA] border border-[#E4E7F2] text-[10.5px] font-semibold text-[#2E3250]"
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
