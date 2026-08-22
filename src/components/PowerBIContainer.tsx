import React, { useState } from 'react';
import { BarChart3, RefreshCw, Filter, Layers2, Sparkles, TrendingUp, PieChart } from 'lucide-react';
import { Button } from './Button';

export const PowerBIContainer: React.FC = () => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  return (
    <div className="w-full flex flex-col gap-6" id="power-bi-container">
      {/* Report Control Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
              <BarChart3 className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">Embedded Power BI Workspace</h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Enterprise Space Analytics & Revenue Pipeline via Microsoft Fabric
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-right text-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-mono">Fabric Sync Status</span>
            <span className="font-semibold text-emerald-600">Active Real-Time Pipeline</span>
          </div>

          <Button variant="outline" size="sm" onClick={() => {}} id="btn-powerbi-filter">
            <Filter className="w-3.5 h-3.5 text-slate-500 mr-1" />
            Filter Metrics
          </Button>

          <Button variant="outline" size="sm" onClick={handleRefresh} isLoading={isRefreshing} id="btn-powerbi-refresh">
            <RefreshCw className="w-3.5 h-3.5 text-slate-500 mr-1" />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Main Power BI Report Container */}
      <div className="w-full min-h-[480px] rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <span className="text-indigo-500">■</span> Power BI Analytics Workspace
          </h2>
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-200"></div>
            <div className="w-3 h-3 rounded-full bg-slate-200"></div>
            <div className="w-3 h-3 rounded-full bg-slate-200"></div>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 p-10 text-center relative">
          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-4 shadow-inner">
            <BarChart3 className="w-8 h-8 stroke-[1.75]" />
          </div>

          <h3 className="text-base font-bold text-slate-900 mb-1 max-w-md">
            Facility Operational Telemetry & Analytics
          </h3>

          <p className="text-xs text-slate-500 max-w-md leading-relaxed mb-6">
            Live operational events, gate transactions, and slot occupancy metrics streamed through the facility data pipeline.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg w-full mb-6 text-left">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                <span>Peak Occupancy</span>
              </div>
              <p className="text-lg font-bold text-slate-900">88.4%</p>
              <p className="text-[10px] text-slate-400">11:00 AM - 02:00 PM</p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
                <PieChart className="w-3.5 h-3.5 text-indigo-600" />
                <span>Turnover Rate</span>
              </div>
              <p className="text-lg font-bold text-slate-900">4.2x</p>
              <p className="text-[10px] text-slate-400">Slots / Day</p>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>EV Utilization</span>
              </div>
              <p className="text-lg font-bold text-slate-900">92%</p>
              <p className="text-[10px] text-slate-400">Active Chargers</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs text-left max-w-md w-full space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Layers2 className="w-4 h-4 text-indigo-600" />
              Pipeline Telemetry Architecture:
            </div>
            <div className="text-[11px] text-slate-600 font-mono space-y-1">
              <div>1. Live Gate & Slot Sensors</div>
              <div>2. Supabase PostgreSQL Operational Core</div>
              <div>3. Analytical Lakehouse & Telemetry Stream</div>
              <div>4. Power BI Embedded Executive Visualizer</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
