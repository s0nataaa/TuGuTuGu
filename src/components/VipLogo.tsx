import React from 'react';

interface VipLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const VipLogo: React.FC<VipLogoProps> = ({ size = 'md', className = '' }) => {
  const sizeStyles: Record<'sm' | 'md' | 'lg', { box: string; top: string; bottom: string }> = {
    sm: {
      box: 'rounded-lg px-2 py-1',
      top: 'text-[9px]',
      bottom: 'text-[8px] px-1.5 py-[1px] tracking-[0.18em]',
    },
    md: {
      box: 'rounded-xl px-2.5 py-1.5',
      top: 'text-[10px]',
      bottom: 'text-[9px] px-2 py-[1.5px] tracking-[0.2em]',
    },
    lg: {
      box: 'rounded-xl px-3 py-2',
      top: 'text-[11px]',
      bottom: 'text-[10px] px-2.5 py-[2px] tracking-[0.22em]',
    },
  };

  const s = sizeStyles[size];

  return (
    <span
      className={`inline-flex shrink-0 flex-col items-center justify-center border border-[#06C167]/80 bg-[#008744] text-center leading-tight shadow-xs select-none ${s.box} ${className}`}
      aria-label="TuGuTuGu VIP"
    >
      <span className={`font-display font-extrabold tracking-tight ${s.top}`}>
        <span className="text-white">TuGu</span>
        <span className="text-black">TuGu</span>
      </span>
      <span
        className={`mt-0.5 w-full rounded-[4px] bg-black font-display font-black text-[#06C167] ${s.bottom}`}
      >
        VIP
      </span>
    </span>
  );
};
