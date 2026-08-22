import React from 'react';
import {
  ExternalLink,
  Database,
  Code2,
  Layers,
  Cpu,
  BarChart3,
  ParkingCircle,
  Calendar,
  Car,
  Users,
  CheckCircle2,
  ArrowRight,
  ArrowDown,
  Sparkles,
  Server,
  Zap,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';

export const AnalyticsPage: React.FC = () => {
  const fabricReportUrl =
    'https://app.fabric.microsoft.com/reportEmbed?reportId=7407686b-f124-4873-9188-50779ea6aa25&autoAuth=true&ctid=d27bd8bc-15b3-4ea8-936e-8724ac9363a7';

  const handleOpenLiveDashboard = () => {
    window.open(fabricReportUrl, '_blank');
  };

  // Pipeline flow items
  const pipelineSteps = [
    {
      id: 'step-1',
      title: 'Supabase Database',
      subtitle: 'PostgreSQL Relational Store',
      icon: <Database className="w-5 h-5 text-indigo-600" />,
      tag: 'OLTP Source',
      badgeVariant: 'primary' as const,
      description: 'Captures real-time parking spaces, gate check-ins, and user records.',
    },
    {
      id: 'step-2',
      title: 'Microsoft Fabric Notebook',
      subtitle: 'PySpark / Python ETL',
      icon: <Code2 className="w-5 h-5 text-amber-600" />,
      tag: 'Automated ETL',
      badgeVariant: 'warning' as const,
      description: 'Scheduled batch extraction and delta transformation scripts.',
    },
    {
      id: 'step-3',
      title: 'Lakehouse',
      subtitle: 'Delta Lake OneLake Tables',
      icon: <Layers className="w-5 h-5 text-purple-600" />,
      tag: 'Lakehouse Engine',
      badgeVariant: 'purple' as const,
      description: 'Consolidated delta parquet storage for scalable query analysis.',
    },
    {
      id: 'step-4',
      title: 'Semantic Model',
      subtitle: 'Direct Lake Relationships',
      icon: <Cpu className="w-5 h-5 text-cyan-600" />,
      tag: 'Direct Lake',
      badgeVariant: 'info' as const,
      description: 'High-speed relational semantic metrics and analytical measures.',
    },
    {
      id: 'step-5',
      title: 'Power BI Dashboard',
      subtitle: 'Interactive BI Report',
      icon: <BarChart3 className="w-5 h-5 text-emerald-600" />,
      tag: 'Visual Telemetry',
      badgeVariant: 'success' as const,
      description: 'Live interactive report visualizations embedded for facility admins.',
    },
  ];

  // 4 Analytics Summary Cards
  const summaryCards = [
    {
      id: 'summary-1',
      title: 'Total Parking Slots',
      description: 'Live operational analytics',
      icon: <ParkingCircle className="w-6 h-6 text-indigo-600" />,
      tag: 'Capacity Tracking',
      colorBg: 'bg-indigo-50/80',
      borderCol: 'border-indigo-100',
    },
    {
      id: 'summary-2',
      title: 'Reservations',
      description: 'Real-time reservation statistics',
      icon: <Calendar className="w-6 h-6 text-purple-600" />,
      tag: 'Booking Velocity',
      colorBg: 'bg-purple-50/80',
      borderCol: 'border-purple-100',
    },
    {
      id: 'summary-3',
      title: 'Vehicles',
      description: 'Registered vehicle insights',
      icon: <Car className="w-6 h-6 text-emerald-600" />,
      tag: 'Fleet Telemetry',
      colorBg: 'bg-emerald-50/80',
      borderCol: 'border-emerald-100',
    },
    {
      id: 'summary-4',
      title: 'Users',
      description: 'User activity analytics',
      icon: <Users className="w-6 h-6 text-blue-600" />,
      tag: 'Active Demographics',
      colorBg: 'bg-blue-50/80',
      borderCol: 'border-blue-100',
    },
  ];

  // Why Microsoft Fabric features
  const fabricFeatures = [
    {
      id: 'feature-1',
      title: 'Lakehouse Storage',
      description:
        'Unified SaaS data foundation built on OneLake open Apache Parquet format, delivering zero-copy multi-engine analytics.',
      icon: <Server className="w-5 h-5 text-indigo-600" />,
    },
    {
      id: 'feature-2',
      title: 'Notebook ETL',
      description:
        'Scalable serverless Spark compute executing automated Python and SQL workflows to process live IoT and transactional feeds.',
      icon: <Code2 className="w-5 h-5 text-amber-600" />,
    },
    {
      id: 'feature-3',
      title: 'Semantic Model',
      description:
        'Direct Lake storage mode reads Delta tables directly with blazing fast in-memory query performance and zero data duplication.',
      icon: <Zap className="w-5 h-5 text-purple-600" />,
    },
    {
      id: 'feature-4',
      title: 'Power BI Analytics',
      description:
        'Interactive, rich enterprise dashboard embedded directly into operational portals for immediate administrative decision-making.',
      icon: <BarChart3 className="w-5 h-5 text-emerald-600" />,
    },
  ];

  return (
    <div className="space-y-8" id="parkiq-analytics-page">
      {/* 1. Page Header */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Microsoft Fabric Analytics
              </h1>
              <Badge variant="purple" size="sm" dot>
                Direct Lake Active
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live business intelligence powered by Microsoft Fabric and Power BI.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              Lakehouse Synced
            </span>
          </div>
        </div>
      </div>

      {/* 2. Modern Hero Card: Live Dashboard */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white border border-indigo-800/40 shadow-md">
        {/* Background decorative accents */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
            <BarChart3 className="w-3.5 h-3.5 text-indigo-300" />
            <span>Fabric Workspace Report</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Live Dashboard
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            This dashboard is connected to Microsoft Fabric Lakehouse and displays analytics generated from the ParkIQ Smart Parking database.
          </p>

          <div className="pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={handleOpenLiveDashboard}
              id="btn-open-live-dashboard"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-900/40 cursor-pointer text-sm px-6 py-3"
            >
              <span>Open Live Dashboard</span>
              <ExternalLink className="w-4 h-4 ml-2 shrink-0" />
            </Button>
          </div>
        </div>
      </div>

      {/* 3. Microsoft Fabric Pipeline Information Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Microsoft Fabric Pipeline</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              End-to-end data ingestion, delta transformation, and semantic visualization architecture
            </p>
          </div>
          <Badge variant="neutral" size="sm">
            5-Stage Architecture
          </Badge>
        </div>

        {/* Connected Cards Flow */}
        <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {pipelineSteps.map((step, index) => (
              <React.Fragment key={step.id}>
                {/* Step Card */}
                <div className="flex-1 p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 hover:border-indigo-200 hover:bg-indigo-50/20 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                        {step.icon}
                      </div>
                      <Badge variant={step.badgeVariant} size="sm">
                        {step.tag}
                      </Badge>
                    </div>

                    <h3 className="text-xs font-bold text-slate-900 tracking-tight">
                      {step.title}
                    </h3>
                    <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
                      {step.subtitle}
                    </span>

                    <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* Arrow Connector (Down on mobile, Right on large screens) */}
                {index < pipelineSteps.length - 1 && (
                  <div className="flex items-center justify-center text-slate-400 shrink-0 py-1 lg:py-0">
                    <ArrowDown className="w-5 h-5 lg:hidden text-indigo-500" />
                    <ArrowRight className="w-5 h-5 hidden lg:block text-indigo-500" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Four Analytics Summary Cards */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Analytics Summary</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Key operational telemetry domains synchronized into Microsoft Fabric
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((card) => (
            <div
              key={card.id}
              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-indigo-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-3 rounded-xl ${card.colorBg} border ${card.borderCol} shadow-2xs`}>
                    {card.icon}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {card.tag}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 tracking-tight">
                  {card.title}
                </h3>

                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] font-semibold text-indigo-600 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Live Sync
                </span>
                <span className="text-[11px] text-slate-400">Lakehouse Synced</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Section: Why Microsoft Fabric? */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Why Microsoft Fabric?</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Architectural advantages of the next-generation end-to-end analytics platform
            </p>
          </div>
          <Badge variant="purple" size="sm">
            Enterprise Architecture
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {fabricFeatures.map((feature) => (
            <div
              key={feature.id}
              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-sm hover:border-purple-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                    {feature.title}
                  </h3>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-400">
                <div className="p-1 rounded-md bg-slate-100 text-slate-600">
                  {feature.icon}
                </div>
                <span>Fabric Capability</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
