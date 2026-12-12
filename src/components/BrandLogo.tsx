import React from 'react';

export type PartnerBrand = 'gopay' | 'gojek' | 'shopee' | 'shopeepay';

interface BrandLogoProps {
  brand: PartnerBrand;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'h-4 w-4 rounded-[4px]',
  sm: 'h-5 w-5 rounded-md',
  md: 'h-7 w-7 rounded-lg',
  lg: 'h-9 w-9 rounded-xl',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  brand,
  size = 'md',
  className = '',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (brand === 'gopay') {
    return (
      <img
        src="/assets/aistudio/image_37affc14.png"
        alt="GoPay"
        className={`inline-block shrink-0 overflow-hidden object-cover shadow-xs ${sizeClass} ${className}`}
      />
    );
  }

  if (brand === 'gojek') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center bg-[#00AA13] shadow-xs ${sizeClass} ${className}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-[70%] w-[70%]" fill="none">
          <path
            d="M12 4C7.58 4 4 7.58 4 12C4 15.05 5.71 17.7 8.23 19.04C8.84 19.37 9.6 18.92 9.6 18.23V16.65C9.6 16.25 9.37 15.89 9.02 15.7C7.6 14.95 6.65 13.58 6.65 12C6.65 9.04 9.04 6.65 12 6.65C14.96 6.65 17.35 9.04 17.35 12C17.35 13.58 16.4 14.95 14.98 15.7C14.63 15.89 14.4 16.25 14.4 16.65V18.23C14.4 18.92 15.16 19.37 15.77 19.04C18.29 17.7 20 15.05 20 12C20 7.58 16.42 4 12 4Z"
            fill="#FFFFFF"
          />
          <circle cx="12" cy="12" r="2.4" fill="#FFFFFF" />
        </svg>
      </span>
    );
  }

  if (brand === 'shopeepay') {
    return (
      <img
        src="/assets/aistudio/image_1e8b1802.png"
        alt="ShopeePay"
        className={`inline-block shrink-0 overflow-hidden object-cover shadow-xs ${sizeClass} ${className}`}
      />
    );
  }

  // Shopee shares the iconic #EE4D2D shopping bag + crisp S emblem
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-[#EE4D2D] shadow-xs ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[72%] w-[72%]" fill="none">
        <path
          d="M8.5 7.5C8.5 5.57 10.07 4 12 4C13.93 4 15.5 5.57 15.5 7.5"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M5.2 8.2C5.2 7.54 5.74 7 6.4 7H17.6C18.26 7 18.8 7.54 18.8 8.2L19.6 18.2C19.69 19.3 18.82 20.25 17.71 20.25H6.29C5.18 20.25 4.31 19.3 4.4 18.2L5.2 8.2Z"
          fill="#FFFFFF"
        />
        <path
          d="M14.3 11.35C14.1 10.75 13.25 10.3 12.1 10.3C10.75 10.3 9.75 11.02 9.75 12.05C9.75 13.05 10.65 13.52 12.15 13.82C13.35 14.06 13.8 14.38 13.8 14.95C13.8 15.62 13.05 16.08 11.95 16.08C10.95 16.08 10.18 15.65 9.85 15"
          stroke="#EE4D2D"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
};
