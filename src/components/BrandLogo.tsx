import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Biểu tượng nhận diện ứng dụng chuyển đổi tự động theo giao diện Sáng / Tối,
 * đồng bộ 100% với cấu trúc vector của `/public/icon.svg`.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-7 h-7',
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <rect
      width="100"
      height="100"
      rx="50"
      className="fill-white dark:fill-[#1c1c1e] transition-colors"
    />
    <circle
      cx="50"
      cy="50"
      r="47"
      fill="none"
      strokeWidth="6"
      className="stroke-[#0F172A] dark:stroke-white transition-colors"
    />
    <g
      transform="translate(15, 18)"
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="stroke-[#0F172A] dark:stroke-white transition-colors"
    >
      <circle cx="24" cy="38" r="12" />
      <line x1="36" y1="14" x2="36" y2="50" />
      <polyline points="46,26 58,38 46,50" />
    </g>
  </svg>
);
