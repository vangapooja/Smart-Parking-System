import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  subtitleText?: string;
  variant?: 'light' | 'dark';
  className?: string;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showSubtitle = true,
  subtitleText = 'Smart Facility Parking',
  variant = 'light',
  className = '',
  onClick,
}) => {
  const isSm = size === 'sm';
  const isLg = size === 'lg';

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const subtitleSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
  };

  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {/* Cool Geometric Hologram / Beacon Icon */}
      <div
        className={`relative ${iconSizes[size]} rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-[1.5px] shadow-md shadow-indigo-500/20 flex items-center justify-center group shrink-0`}
      >
        {/* Glow ambient background */}
        <div className="absolute inset-0 rounded-xl bg-indigo-500/30 blur-xs transition-opacity group-hover:opacity-100 opacity-60" />

        <div className="relative w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center overflow-hidden">
          {/* Subtle radar / grid line decoration */}
          <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:6px_6px] opacity-20" />

          {/* Futuristic Stylized Parking IQ Beacon SVG */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`${isSm ? 'w-4 h-4' : isLg ? 'w-6 h-6' : 'w-5 h-5'} text-white drop-shadow-sm`}
          >
            {/* Outer Signal Arc */}
            <path
              d="M17.5 7.5C18.8 8.8 19.5 10.5 19.5 12.3C19.5 14.1 18.8 15.8 17.5 17.1"
              stroke="#818CF8"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="opacity-80"
            />
            {/* Center P Letter Spine */}
            <path
              d="M7 5.5V18.5"
              stroke="white"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
            {/* P Curved Loop */}
            <path
              d="M7 5.5H12C13.933 5.5 15.5 7.067 15.5 9C15.5 10.933 13.933 12.5 12 12.5H7"
              stroke="white"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Smart IQ Sensor Beacon Dot */}
            <circle cx="12" cy="9" r="1.5" fill="#38BDF8" />
            {/* Base sensor node pulse */}
            <circle cx="7" cy="18.5" r="1.25" fill="#818CF8" />
          </svg>
        </div>
      </div>

      {/* Typography */}
      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1 leading-tight">
          <span
            className={`font-black tracking-tight ${titleSizes[size]} ${
              variant === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Park<span className="text-indigo-600 bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">IQ</span>
          </span>
          <span className="px-1.5 py-0.2 rounded-md bg-indigo-100 text-indigo-700 font-mono text-[9px] font-bold tracking-wider uppercase border border-indigo-200/60 shadow-2xs">
            PRO
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`font-medium tracking-wide block ${subtitleSizes[size]} ${
              variant === 'dark' ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtitleText}
          </span>
        )}
      </div>
    </div>
  );
};
