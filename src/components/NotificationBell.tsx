import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { TodoNotice } from './TodoNotice';

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 stroke-[1.75]" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-slate-200/90 shadow-xl z-50 p-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Operational Notifications</h4>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-semibold">
              Live Feed
            </span>
          </div>

          <div className="py-3">
            <TodoNotice note="Connect Notification API for real-time WebSocket / SSE alerts" />
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-center my-2">
              <CheckCheck className="w-5 h-5 text-slate-400 mx-auto mb-1" />
              <p className="text-xs text-slate-600 font-medium">Notification Center Ready</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Events stream from facility gate sensors when connected.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
