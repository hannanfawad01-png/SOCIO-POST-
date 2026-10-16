/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { SchedulerView } from './components/SchedulerView';
import { AndroidSimulatorView } from './components/AndroidSimulatorView';
import { ConnectedAccountsView } from './components/ConnectedAccountsView';
import { AnalyticsView } from './components/AnalyticsView';
import { AdminConsoleView } from './components/AdminConsoleView';
import { AuthModal } from './components/AuthModal';
import { TraceModal } from './components/TraceModal';
import { User, ScheduledTask, DispatchLogStep } from './types';
import { authService } from './services/authService';
import { storageService } from './services/storageService';
import { schedulerDaemon } from './services/schedulerDaemon';
import { RefreshCw, Smartphone, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('scheduler');
  const [currentUser, setCurrentUser] = useState<User | null>(() => authService.getCurrentUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [tasks, setTasks] = useState<ScheduledTask[]>(() => storageService.getTasks());
  const [activeTraceTask, setActiveTraceTask] = useState<ScheduledTask | null>(null);

  // Active running task banner state
  const [liveRunningState, setLiveRunningState] = useState<{
    task: ScheduledTask;
    currentStep?: number;
    totalSteps?: number;
    lastStep?: DispatchLogStep;
  } | null>(null);

  const refreshTasks = () => {
    setTasks(storageService.getTasks());
    // Also refresh active trace if open
    if (activeTraceTask) {
      const refreshed = storageService.getTasks().find(t => t.id === activeTraceTask.id);
      if (refreshed) setActiveTraceTask(refreshed);
    }
  };

  useEffect(() => {
    // Start background scheduler daemon
    schedulerDaemon.start();

    // Subscribe to real-time events
    const unsubscribe = schedulerDaemon.subscribe(event => {
      if (event.type === 'TASK_STARTED' && event.task) {
        setLiveRunningState({ task: event.task });
        refreshTasks();
      } else if (event.type === 'STEP' && event.task) {
        setLiveRunningState({
          task: event.task,
          currentStep: event.currentStep,
          totalSteps: event.totalSteps,
          lastStep: event.step,
        });
        refreshTasks();
      } else if (event.type === 'TASK_COMPLETED' || event.type === 'TASK_FAILED') {
        refreshTasks();
        setTimeout(() => {
          setLiveRunningState(null);
        }, 3500);
      } else if (event.type === 'TICK') {
        // Refresh periodically
        setTasks(storageService.getTasks());
      }
    });

    return () => {
      unsubscribe();
      schedulerDaemon.stop();
    };
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    refreshTasks();
    if (user.role === 'admin') {
      setActiveTab('admin');
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    if (activeTab === 'admin') {
      setActiveTab('scheduler');
    }
    refreshTasks();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Navbar Contract */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Real-time Global Dispatch Notification Banner */}
      {liveRunningState && (
        <div className="bg-indigo-950/90 border-b border-indigo-800/80 px-6 py-2.5 text-xs text-indigo-200 flex items-center justify-between gap-4 animate-fade-in backdrop-blur-sm sticky top-[57px] z-30">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
            <div>
              <span className="font-semibold text-white">
                Autonomous Dispatch Running:
              </span>{' '}
              <span>{liveRunningState.task.title}</span>
              <span className="text-indigo-400 ml-1">
                ({liveRunningState.task.platform.toUpperCase()} → {liveRunningState.task.recipient})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {liveRunningState.currentStep && liveRunningState.totalSteps && (
              <span className="font-mono text-[11px] bg-indigo-900/80 px-2 py-0.5 rounded border border-indigo-700/60">
                Step {liveRunningState.currentStep}/{liveRunningState.totalSteps}: {liveRunningState.lastStep?.stage}
              </span>
            )}
            <button
              onClick={() => setActiveTraceTask(liveRunningState.task)}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-semibold transition-colors"
            >
              View Live Trace
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'scheduler' && (
          <SchedulerView
            tasks={tasks}
            onRefreshTasks={refreshTasks}
            currentUser={currentUser}
            onOpenTrace={task => setActiveTraceTask(task)}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'accessibility' && (
          <AndroidSimulatorView />
        )}

        {activeTab === 'accounts' && (
          <ConnectedAccountsView
            currentUser={currentUser}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView tasks={tasks} />
        )}

        {activeTab === 'admin' && (
          <AdminConsoleView
            currentUser={currentUser}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}
      </main>

      {/* Trace Log Modal */}
      <TraceModal
        task={activeTraceTask}
        onClose={() => setActiveTraceTask(null)}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
}
