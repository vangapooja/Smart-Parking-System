import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white border-t border-slate-200 px-8 py-4 mt-auto shrink-0">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Fabric Gateway Active
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Frontend v1.0 Dev
          </span>
        </div>
        <div className="text-[10px] text-slate-400 font-medium">
          © 2026 ParkIQ • Enterprise Solution
        </div>
      </div>
    </footer>
  );
};
