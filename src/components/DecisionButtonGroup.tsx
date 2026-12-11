import React from 'react';
import { CardWaveTheme } from '../utils/cardTheme';

interface DecisionButtonGroupProps {
  theme: CardWaveTheme;
  variant: 'equal' | 'primary-secondary';
  leftLabel: string;
  rightLabel: string;
  onLeftClick: () => void;
  onRightClick: () => void;
  selectedSide?: 'left' | 'right' | null;
  tintSecondary?: boolean;
}

export const DecisionButtonGroup: React.FC<DecisionButtonGroupProps> = ({
  theme,
  variant,
  leftLabel,
  rightLabel,
  onLeftClick,
  onRightClick,
  selectedSide = null,
  tintSecondary = false,
}) => {
  if (variant === 'equal') {
    const leftSelected = selectedSide === 'left';
    const rightSelected = selectedSide === 'right';
    const hasSelection = selectedSide !== null;

    return (
      <div className="relative z-10 flex items-center gap-3 pt-3.5">
        <button
          onClick={onLeftClick}
          style={
            leftSelected
              ? {
                  backgroundColor: theme.btnActiveBg,
                  borderColor: theme.btnActiveBg,
                  color: '#FFFFFF',
                }
              : {
                  backgroundColor: theme.btnTintBg,
                  borderColor: theme.btnBorder,
                  color: theme.btnText,
                }
          }
          className={`flex-1 h-[50px] rounded-full border font-display font-medium text-[15px] transition-all duration-200 active:scale-95 ${
            hasSelection && !leftSelected ? 'opacity-40' : 'opacity-100'
          }`}
        >
          {leftLabel}
        </button>

        <button
          onClick={onRightClick}
          style={
            rightSelected
              ? {
                  backgroundColor: theme.btnActiveBg,
                  borderColor: theme.btnActiveBg,
                  color: '#FFFFFF',
                }
              : {
                  backgroundColor: theme.btnTintBg,
                  borderColor: theme.btnBorder,
                  color: theme.btnText,
                }
          }
          className={`flex-1 h-[50px] rounded-full border font-display font-medium text-[15px] transition-all duration-200 active:scale-95 ${
            hasSelection && !rightSelected ? 'opacity-40' : 'opacity-100'
          }`}
        >
          {rightLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-10 flex items-center gap-3 pt-3.5">
      <button
        onClick={onLeftClick}
        style={tintSecondary ? {
          backgroundColor: theme.btnTintBg,
          border: `1px solid ${theme.btnBorder}`,
          color: theme.btnText,
        } : undefined}
        className="flex-1 h-[50px] rounded-full bg-[#F5F5F7] text-[#666666] font-display font-medium text-[15px] transition-all duration-200 active:scale-95"
      >
        {leftLabel}
      </button>

      <button
        onClick={onRightClick}
        style={{ backgroundColor: theme.btnActiveBg }}
        className="flex-1 h-[50px] rounded-full text-white font-display font-medium text-[15px] transition-all duration-200 active:scale-95"
      >
        {rightLabel}
      </button>
    </div>
  );
};
