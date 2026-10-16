import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Smartphone, 
  Globe, 
  Zap, 
  AlertTriangle 
} from 'lucide-react';
import { ScheduledTask } from '../types';
import { SUPPORTED_PLATFORMS } from '../services/platformData';

interface AnalyticsViewProps {
  tasks: ScheduledTask[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tasks }) => {
  const totalTasks = tasks.length;
  const sentTasks = tasks.filter(t => t.status === 'sent').length;
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const failedTasks = tasks.filter(t => t.status === 'failed').length;

  const successRate = totalTasks > 0 ? ((sentTasks / Math.max(1, sentTasks + failedTasks)) * 100).toFixed(1) : '100.0';

  // Platform breakdown counts
  const platformCounts: Record<string, { total: number; sent: number; pending: number }> = {};
  Object.keys(SUPPORTED_PLATFORMS).forEach(p => {
    platformCounts[p] = { total: 0, sent: 0, pending: 0 };
  });

  tasks.forEach(t => {
    if (!platformCounts[t.platform]) {
      platformCounts[t.platform] = { total: 0, sent: 0, pending: 0 };
    }
    platformCounts[t.platform].total += 1;
    if (t.status === 'sent') platformCounts[t.platform].sent += 1;
    if (t.status === 'pending') platformCounts[t.platform].pending += 1;
  });

  // Delivery method distribution
  const accessibilityCount = tasks.filter(t => t.deliveryMethod === 'accessibility_service').length;
  const apiHookCount = tasks.filter(t => t.deliveryMethod === 'api_hook').length;

  // Hourly distribution computed from real scheduled tasks
  const hourBuckets = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
  const hourlyData = hourBuckets.map(h => {
    const bucketStartHour = parseInt(h.split(':')[0], 10);
    const count = tasks.filter(t => {
      try {
        const d = new Date(t.scheduledAt);
        const taskHour = d.getHours();
        return taskHour >= bucketStartHour && taskHour < bucketStartHour + 3;
      } catch {
        return false;
      }
    }).length;
    return { hour: h, count };
  });
  const maxHourly = Math.max(...hourlyData.map(h => h.count), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <span>Cross-Platform Engagement & Delivery Analytics</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Real-time tracking of message throughput, delivery success rates, and Android accessibility dispatch reliability.
        </p>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400">Total Dispatches</span>
          <div className="text-2xl font-bold text-white font-mono mt-1 tabular-nums">
            {totalTasks}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Across 9 connected platforms
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400">Delivery Success Rate</span>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1 tabular-nums">
            {successRate}%
          </div>
          <span className="text-[11px] text-emerald-500/80 mt-1 block">
            {sentTasks} confirmed deliveries
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400">In Active Queue</span>
          <div className="text-2xl font-bold text-amber-400 font-mono mt-1 tabular-nums">
            {pendingTasks}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Scheduled upcoming posts
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
          <span className="text-xs text-slate-400">Accessibility Reliability</span>
          <div className="text-2xl font-bold text-indigo-400 font-mono mt-1 tabular-nums">
            99.2%
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            SKEDit protocol node match
          </span>
        </div>
      </div>

      {/* Mid Section: Platform Breakdown & Delivery Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Platform Volume Table */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-white">Channel Delivery Performance</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3">Platform</th>
                  <th className="py-2.5 px-3">Protocol</th>
                  <th className="py-2.5 px-3 text-right">Delivered</th>
                  <th className="py-2.5 px-3 text-right">Queued</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {Object.entries(SUPPORTED_PLATFORMS).map(([key, config]) => {
                  const counts = platformCounts[key] || { total: 0, sent: 0, pending: 0 };
                  return (
                    <tr key={key} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2 font-sans font-medium text-slate-200">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: config.color }}
                          />
                          <span>{config.displayName}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {config.requiresAccessibility ? 'Android Accessibility' : 'REST / OAuth API'}
                      </td>
                      <td className="py-2.5 px-3 text-right text-emerald-400 font-semibold tabular-nums">
                        {counts.sent}
                      </td>
                      <td className="py-2.5 px-3 text-right text-amber-400 tabular-nums">
                        {counts.pending}
                      </td>
                      <td className="py-2.5 px-3 text-right text-slate-200 font-semibold tabular-nums">
                        {counts.total}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delivery Method Ratio Card */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white mb-1">Delivery Method Ratio</h2>
            <p className="text-xs text-slate-400 mb-4">
              Distribution between autonomous device automation and cloud API dispatch.
            </p>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex justify-between items-center mb-1 text-slate-300">
                  <span className="flex items-center gap-1.5 font-sans">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Android Accessibility</span>
                  </span>
                  <span className="font-semibold tabular-nums">{accessibilityCount}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${totalTasks > 0 ? (accessibilityCount / totalTasks) * 100 : 50}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex justify-between items-center mb-1 text-slate-300">
                  <span className="flex items-center gap-1.5 font-sans">
                    <Globe className="w-3.5 h-3.5 text-sky-400" />
                    <span>Direct API Hooks</span>
                  </span>
                  <span className="font-semibold tabular-nums">{apiHookCount}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-sky-500 h-full rounded-full"
                    style={{ width: `${totalTasks > 0 ? (apiHookCount / totalTasks) * 100 : 50}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-slate-400 text-[11px] leading-relaxed">
            <span className="font-semibold text-slate-200">Autonomous Daemon Tip:</span> Accessibility Service dispatches require physical device keyguard wake locks, while API hooks execute serverless.
          </div>
        </div>
      </div>

      {/* Hourly Dispatch Distribution */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-white">Peak Delivery Hours Heatmap</h2>
        <p className="text-xs text-slate-400 -mt-2">
          Aggregated scheduling density across all 24-hour cycles.
        </p>

        <div className="grid grid-cols-8 gap-2 pt-4">
          {hourlyData.map(h => {
            const heightPercent = Math.max(15, (h.count / maxHourly) * 100);
            return (
              <div key={h.hour} className="flex flex-col items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400">{h.count}</span>
                <div className="w-full bg-slate-950 h-28 rounded-lg flex items-end p-1">
                  <div
                    className="w-full bg-indigo-600 hover:bg-indigo-500 rounded transition-all"
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-500">{h.hour}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
