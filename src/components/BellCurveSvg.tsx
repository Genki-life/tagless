import React from 'react';

interface BellCurveSvgProps {
  percentileNum: number; // 0..100
  depthMeters: number;
  percentileText: string;
  compact?: boolean;
}

export const BellCurveSvg: React.FC<BellCurveSvgProps> = ({
  percentileNum,
  depthMeters,
  percentileText,
  compact = false,
}) => {
  // Map percentileNum (5..99.5) across x: 24..276
  const clamped = Math.max(8, Math.min(97, percentileNum));
  const markerX = 24 + ((clamped - 5) / 95) * 252;

  // Normal distribution curve approximation y(x) centered at x=150
  const sigma = 46;
  const bellY = (x: number) => {
    const z = (x - 150) / sigma;
    return 116 - 84 * Math.exp(-0.5 * z * z);
  };
  const markerY = bellY(markerX);

  // Build SVG path
  const points: string[] = [];
  for (let x = 16; x <= 284; x += 4) {
    points.push(`${x === 16 ? 'M' : 'L'} ${x} ${bellY(x).toFixed(1)}`);
  }
  const strokePath = points.join(' ');
  const fillPath = `${strokePath} L 284 118 L 16 118 Z`;

  return (
    <div className="w-full">
      <svg viewBox="0 0 300 138" className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="bellFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111318" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#111318" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Baseline */}
        <line x1="16" y1="118" x2="284" y2="118" stroke="#111318" strokeOpacity="0.14" strokeWidth="1" />

        {/* Bell Fill & Stroke */}
        <path d={fillPath} fill="url(#bellFill)" />
        <path d={strokePath} fill="none" stroke="#111318" strokeWidth="2.2" strokeLinecap="round" />

        {/* Plumb line for user's score */}
        <line
          x1={markerX}
          y1={markerY}
          x2={markerX}
          y2="118"
          stroke="#F59E3F"
          strokeWidth="2"
          strokeDasharray="3 3"
        />
        <circle cx={markerX} cy={markerY} r="5.5" fill="#F59E3F" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Callout badge */}
        {!compact && (
          <g transform={`translate(${Math.min(220, Math.max(46, markerX))}, ${Math.max(18, markerY - 18)})`}>
            <rect x="-36" y="-13" width="72" height="22" rx="11" fill="#111318" />
            <text
              x="0"
              y="2"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10.5"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans"
            >
              {percentileText}
            </text>
          </g>
        )}

        {/* Depth axis ticks */}
        <text x="16" y="133" fill="#111318" fillOpacity="0.5" fontSize="10" fontFamily="Plus Jakarta Sans">
          0m
        </text>
        <text x="150" y="133" textAnchor="middle" fill="#111318" fillOpacity="0.5" fontSize="10" fontFamily="Plus Jakarta Sans">
          2,000m
        </text>
        <text x="284" y="133" textAnchor="end" fill="#111318" fillOpacity="0.5" fontSize="10" fontFamily="Plus Jakarta Sans">
          4,000m
        </text>
      </svg>
      {!compact && (
        <div className="flex items-center justify-between text-[12px] text-[#111318]/65 mt-1 px-1">
          <span>零剧透战绩曲线</span>
          <span className="tabular-nums font-semibold text-[#111318]">{depthMeters.toLocaleString()}m</span>
        </div>
      )}
    </div>
  );
};
