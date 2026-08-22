import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon?: React.ReactNode;
  description?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeType = 'neutral',
  icon,
  description,
  className = '',
}) => {
  const changeColors = {
    positive: 'text-emerald-700 bg-emerald-50 border-emerald-200/60',
    negative: 'text-red-700 bg-red-50 border-red-200/60',
    neutral: 'text-slate-700 bg-slate-100 border-slate-200',
  };

  return (
    <div className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">{title}</span>
        {icon && <div className="p-2 rounded-lg bg-slate-50 text-indigo-600 border border-slate-100">{icon}</div>}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-2xl font-bold text-slate-900 tracking-tight">{value}</span>
        {change && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${changeColors[changeType]}`}>
            {change}
          </span>
        )}
      </div>

      {description && <p className="mt-2 text-[10px] text-slate-500 font-normal leading-normal">{description}</p>}
    </div>
  );
};
