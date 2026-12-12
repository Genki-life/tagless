import type { ReactNode } from 'react';
import { UserAvatar } from './UserAvatar';

interface ProfileStat {
  label: string;
  value: string | number;
  onClick?: () => void;
}

interface ProfileSummaryProps {
  name: string;
  title?: string;
  passiveAvatar?: boolean;
  stats: ProfileStat[];
  headerAction?: ReactNode;
  children?: ReactNode;
}

export function ProfileSummary({ name, title, passiveAvatar, stats, headerAction, children }: ProfileSummaryProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <h2 className="font-display text-[24px] font-black tracking-[-0.025em] text-[#0D0E12] wrap-anywhere">{name}</h2>
          {title && <span className="rounded-full bg-[#0D0E12] px-2.5 py-0.5 text-[11px] font-bold text-white">{title}</span>}
        </div>
        {headerAction}
      </div>
      <div className="flex items-center gap-5">
        <UserAvatar passive={passiveAvatar} seed={name} alt={name}
          className="w-15 h-15 ring-2 ring-white shadow-[0_8px_20px_rgba(13,14,18,0.12)]" />
        <div className="grid min-w-0 flex-1 grid-cols-3 gap-2">
          {stats.map(({ label, value, onClick }) => {
            const content = <>
              <div className="text-[11px] text-[#646A78]">{label}</div>
              <div className="font-display mt-0.5 text-[20px] font-black text-[#0D0E12] tabular-nums">{value}</div>
            </>;
            return onClick
              ? <button key={label} onClick={onClick} className="text-left">{content}</button>
              : <div key={label}>{content}</div>;
          })}
        </div>
      </div>
      {children}
    </div>
  );
}
