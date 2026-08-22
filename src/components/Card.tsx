import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  subtitle,
  action,
  glass = false,
}) => {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 p-6 transition-all duration-200 ${
        glass
          ? 'bg-white/80 backdrop-blur-md shadow-sm'
          : 'bg-white shadow-sm hover:shadow-md'
      } ${className}`}
    >
      {(title || subtitle || action) && (
        <div className="flex items-center justify-between mb-5">
          <div>
            {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
