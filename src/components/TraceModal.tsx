import React from 'react';
import { X, CheckCircle2, Clock, AlertTriangle, Info, Smartphone } from 'lucide-react';
import { ScheduledTask } from '../types';
import { SUPPORTED_PLATFORMS } from '../services/platformData';

interface TraceModalProps {
  task: ScheduledTask | null;
  onClose: () => void;
}

export const TraceModal: React.FC<TraceModalProps> = ({ task, onClose }) => {
  if (!task) return null;

  const platformInfo = SUPPORTED_PLATFORMS[task.platform];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 text-slate-200 max-h-[85vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">{task.title}</span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-mono text-indigo-400 uppercase">{platformInfo?.displayName || task.platform}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Target: <span className="font-mono text-slate-300">{task.recipient}</span> · Method:{' '}
              <span className="text-slate-300 capitalize">{task.deliveryMethod.replace('_', ' ')}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Preview */}
        <div className="py-3 px-3.5 my-3 bg-slate-950/70 border border-slate-800 rounded-lg text-xs shrink-0">
          <div className="text-[11px] font-medium text-slate-400 mb-1">Payload Content</div>
          <p className="text-slate-300 font-sans leading-relaxed whitespace-pre-wrap">{task.content}</p>
          {task.attachments && task.attachments.length > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-indigo-300">
              <span className="font-medium">Attached Media:</span>
              {task.attachments.map(a => (
                <span key={a.id} className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300">
                  {a.name} ({a.size})
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Trace logs container */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400 px-1 pt-1">
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
              <span>Android Accessibility Execution Trace</span>
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {task.logs?.length || 0} event stages recorded
            </span>
          </div>

          {(!task.logs || task.logs.length === 0) ? (
            <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
              No runtime dispatch logs captured yet. Logs will be recorded when the task executes.
            </div>
          ) : (
            <div className="space-y-2">
              {task.logs.map((log, idx) => {
                const isSuccess = log.status === 'success';
                const isError = log.status === 'error';
                const isWarning = log.status === 'warning';

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border text-xs transition-colors ${
                      isError 
                        ? 'bg-rose-950/20 border-rose-800/50 text-rose-200' 
                        : isSuccess
                        ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-200'
                        : isWarning
                        ? 'bg-amber-950/20 border-amber-800/40 text-amber-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 font-semibold text-[11px]">
                        {isError ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        ) : isSuccess ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : isWarning ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        )}
                        <span className="font-mono uppercase tracking-wide">{log.stage}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                        {log.durationMs !== undefined && (
                          <span>+{log.durationMs}ms</span>
                        )}
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>
                    <p className="text-[11px] leading-relaxed opacity-90 pl-5">
                      {log.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <div>
            Status:{' '}
            <span className={`font-semibold capitalize ${
              task.status === 'sent' ? 'text-emerald-400' : task.status === 'failed' ? 'text-rose-400' : 'text-amber-400'
            }`}>
              {task.status}
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors"
          >
            Close Trace
          </button>
        </div>
      </div>
    </div>
  );
};
