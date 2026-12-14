import React from 'react';

interface SectionBarProps {
  leftLabel: string;
  rightLabel: string;
  centerValue?: string;
  onCenterChange?: (value: string) => void;
  centerPlaceholder?: string;
  editableCenter?: boolean;
  ariaLabel?: string;
  noTopBorder?: boolean;
}

export function SectionBar({
  leftLabel,
  rightLabel,
  centerValue = '',
  onCenterChange,
  centerPlaceholder = '',
  editableCenter = false,
  ariaLabel,
  noTopBorder = false,
}: SectionBarProps) {
  return (
    <div
      className={`flex items-center bg-[#D6D6D6] border-b border-stone-800 px-3 py-1.5 text-stone-900 select-none ${
        noTopBorder ? '' : 'border-t'
      }`}
    >
      <div className="w-[104px] sm:w-[116px] shrink-0 text-[20px] leading-snug font-bold tracking-[0.14em] text-center whitespace-nowrap">
        {leftLabel}
      </div>

      <div className="relative flex-1 flex items-center justify-center min-w-0 px-2">
        <div
          aria-hidden="true"
          className="w-full border-b-[1.5px] border-dotted border-stone-700/80 translate-y-[1px]"
        />
        {editableCenter && onCenterChange && (
          <input
            type="text"
            value={centerValue}
            onChange={(e) => onCenterChange(e.target.value)}
            placeholder={centerPlaceholder}
            aria-label={ariaLabel || `${leftLabel} 제목 입력`}
            className={`bulletin-input absolute inset-x-2 mx-auto text-center text-[20px] leading-snug font-bold text-stone-900 px-2 py-0.5 transition-colors focus:outline-none focus:bg-[#EBEBEB] placeholder:text-[13.5px] placeholder:text-stone-500/75 placeholder:font-normal ${
              centerValue
                ? 'bg-[#D6D6D6] max-w-[96%]'
                : 'bg-transparent focus:bg-[#D6D6D6] max-w-[82%] hover:bg-[#E2E2E2]/80'
            }`}
          />
        )}
      </div>

      <div className="w-[104px] sm:w-[116px] shrink-0 text-[20px] leading-snug font-bold tracking-[0.14em] text-center whitespace-nowrap">
        {rightLabel}
      </div>
    </div>
  );
}
