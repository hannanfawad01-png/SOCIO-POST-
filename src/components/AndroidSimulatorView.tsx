import React, { useState } from 'react';
import { 
  Smartphone, 
  Play, 
  Settings2, 
  Code2, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Terminal, 
  Layers, 
  Activity,
  Cpu,
  Zap,
  BatteryCharging
} from 'lucide-react';
import { PlatformType, AccessibilityConfig, DispatchLogStep } from '../types';
import { SUPPORTED_PLATFORMS, PLATFORM_AUTOMATION_STEPS } from '../services/platformData';
import { storageService } from '../services/storageService';
import { accessibilityEngine, AndroidNodeInspection } from '../services/accessibilityEngine';

export const AndroidSimulatorView: React.FC = () => {
  const [config, setConfig] = useState<AccessibilityConfig>(() => storageService.getAccessibilityConfig());
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>('whatsapp');
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [simulatedLogs, setSimulatedLogs] = useState<DispatchLogStep[]>([]);
  const [activeTab, setActiveTab] = useState<'device' | 'nodes' | 'companion_setup'>('device');
  const [testRecipient, setTestRecipient] = useState('');
  const [testMessage, setTestMessage] = useState('');

  const inspectedNodes = accessibilityEngine.getInspectedNodes(selectedPlatform);
  const automationSteps = PLATFORM_AUTOMATION_STEPS[selectedPlatform] || [];

  const handleToggleService = () => {
    const updated = { ...config, serviceActive: !config.serviceActive };
    setConfig(updated);
    storageService.saveAccessibilityConfig(updated);
  };

  const handleToggleBattery = () => {
    const updated = { ...config, batteryOptimizationWhitelisted: !config.batteryOptimizationWhitelisted };
    setConfig(updated);
    storageService.saveAccessibilityConfig(updated);
  };

  const handleToggleWake = () => {
    const updated = { ...config, keyguardWakeEnabled: !config.keyguardWakeEnabled };
    setConfig(updated);
    storageService.saveAccessibilityConfig(updated);
  };

  const handleDelayChange = (val: number) => {
    const updated = { ...config, autoInputDelayMs: val };
    setConfig(updated);
    storageService.saveAccessibilityConfig(updated);
  };

  // Run the live accessibility simulation on the visual smartphone
  const runLiveTest = async () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setCurrentStepIdx(0);
    setSimulatedLogs([]);

    const steps = PLATFORM_AUTOMATION_STEPS[selectedPlatform];
    const logs: DispatchLogStep[] = [];

    for (let i = 0; i < steps.length; i++) {
      setCurrentStepIdx(i + 1);
      const step = steps[i];

      const log: DispatchLogStep = {
        timestamp: new Date().toISOString(),
        stage: step.action,
        detail: step.detail,
        status: i === steps.length - 1 ? 'success' : 'info',
        durationMs: config.autoInputDelayMs,
      };

      logs.push(log);
      setSimulatedLogs([...logs]);

      await new Promise(r => setTimeout(r, Math.max(600, config.autoInputDelayMs * 1.5)));
    }

    setIsSimulating(false);
  };

  const platformInfo = SUPPORTED_PLATFORMS[selectedPlatform];

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-xl">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-indigo-400" />
            <span>Android Accessibility Automation Engine</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            SKEDit-style autonomous background delivery engine utilizing Android Accessibility Services and UI node injection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleService}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              config.serviceActive
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/15 border border-rose-500/30 text-rose-400'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{config.serviceActive ? 'Daemon Running' : 'Daemon Paused'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('device')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            activeTab === 'device' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Device Live Simulator
        </button>
        <button
          onClick={() => setActiveTab('nodes')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            activeTab === 'nodes' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          UI Node Hierarchy Inspector
        </button>
        <button
          onClick={() => setActiveTab('companion_setup')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            activeTab === 'companion_setup' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Companion Bridge & ADB Guide
        </button>
      </div>

      {activeTab === 'device' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Simulated Android Phone Frame */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-[320px] sm:w-[350px] bg-slate-950 border-[6px] border-slate-800 rounded-[38px] shadow-2xl overflow-hidden relative flex flex-col h-[620px]">
              {/* Phone Speaker & Camera Notch */}
              <div className="h-6 bg-slate-900 flex items-center justify-between px-6 text-[10px] text-slate-400 font-mono select-none shrink-0">
                <span>09:41</span>
                <div className="w-14 h-3.5 bg-black rounded-full mx-auto" />
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <BatteryCharging className="w-3 h-3 text-emerald-400" />
                </div>
              </div>

              {/* Phone Screen Canvas */}
              <div className="flex-1 bg-slate-900/90 relative flex flex-col justify-between overflow-hidden p-4">
                {/* Platform Header inside phone */}
                <div 
                  className="rounded-lg p-2.5 text-white flex items-center justify-between shadow-md shrink-0 transition-colors"
                  style={{ backgroundColor: platformInfo?.color || '#334155' }}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-xs">{platformInfo?.displayName}</span>
                    <span className="text-[10px] opacity-80 font-mono">vAutoFlow</span>
                  </div>
                  <span className="text-[10px] bg-black/25 px-1.5 py-0.5 rounded">
                    {isSimulating ? `Step ${currentStepIdx}/${automationSteps.length}` : 'Idle'}
                  </span>
                </div>

                {/* Main Screen Body: Interactive visual state */}
                <div className="my-auto py-4 flex flex-col items-center text-center space-y-3">
                  {currentStepIdx === 0 && (
                    <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl max-w-[260px]">
                      <Smartphone className="w-8 h-8 text-indigo-400 mx-auto mb-2 animate-pulse" />
                      <div className="text-xs font-semibold text-white">Accessibility Standby</div>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Select a platform and press "Execute Test Dispatch" to inspect the live accessibility workflow.
                      </p>
                    </div>
                  )}

                  {currentStepIdx === 1 && (
                    <div className="p-4 bg-indigo-950/40 border border-indigo-700/60 rounded-xl max-w-[260px] animate-bounce">
                      <Zap className="w-7 h-7 text-amber-400 mx-auto mb-1" />
                      <div className="text-xs font-semibold text-white">Screen Wake & Keyguard Dismiss</div>
                      <p className="text-[10px] text-indigo-200 mt-1">
                        PowerManager acquired wake lock. Dismissed device keyguard.
                      </p>
                    </div>
                  )}

                  {currentStepIdx === 2 && (
                    <div className="p-4 bg-slate-950/90 border border-indigo-500/50 rounded-xl max-w-[260px]">
                      <Code2 className="w-7 h-7 text-indigo-400 mx-auto mb-1" />
                      <div className="text-xs font-semibold text-white">Launching Target App Intent</div>
                      <p className="text-[10px] font-mono text-slate-400 mt-1">
                        {platformInfo?.packageName}
                      </p>
                    </div>
                  )}

                  {currentStepIdx === 3 && (
                    <div className="w-full bg-slate-950/90 border border-slate-800 rounded-lg p-3 text-left">
                      <div className="text-[10px] text-slate-400 mb-1">Target Contact Match</div>
                      <div className="text-xs font-mono text-emerald-400 bg-slate-900 px-2 py-1 rounded">
                        {testRecipient || '+1 (555) 000-0000'}
                      </div>
                      <div className="text-[9px] text-slate-500 mt-1">
                        AccessibilityNodeInfo matched in conversation list.
                      </div>
                    </div>
                  )}

                  {currentStepIdx === 4 && (
                    <div className="w-full bg-slate-950/90 border border-indigo-500/50 rounded-lg p-3 text-left">
                      <div className="text-[10px] text-indigo-400 mb-1">Injecting Message Text Buffer</div>
                      <div className="text-xs text-white bg-slate-900 p-2 rounded line-clamp-3">
                        {testMessage || 'Automated message text payload'}
                      </div>
                      <div className="text-[9px] text-slate-400 mt-1">
                        ACTION_SET_TEXT applied to compose view node.
                      </div>
                    </div>
                  )}

                  {currentStepIdx >= 5 && (
                    <div className="p-4 bg-emerald-950/40 border border-emerald-600/60 rounded-xl max-w-[260px]">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-1" />
                      <div className="text-xs font-semibold text-emerald-200">Send Triggered & Confirmed!</div>
                      <p className="text-[10px] text-slate-300 mt-1">
                        Simulated tap on send FAB completed. Delivery ticks verified.
                      </p>
                    </div>
                  )}
                </div>

                {/* Simulated Bottom Composer Bar in Phone */}
                <div className="bg-slate-950 border border-slate-800 p-2 rounded-xl flex items-center gap-2 shrink-0">
                  <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 text-xs">
                    +
                  </div>
                  <div className="flex-1 bg-slate-900 px-2 py-1 rounded text-[11px] text-slate-300 truncate">
                    {currentStepIdx >= 4 ? testMessage : 'Type a message...'}
                  </div>
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                    style={{ backgroundColor: platformInfo?.color || '#6366f1' }}
                  >
                    ➤
                  </div>
                </div>
              </div>

              {/* Bottom Home Indicator Bar */}
              <div className="h-4 bg-slate-900 flex items-center justify-center shrink-0">
                <div className="w-24 h-1 bg-slate-600 rounded-full" />
              </div>
            </div>

            <span className="text-[11px] text-slate-500 mt-3 font-mono">
              Host Device: {config.connectedDevice.model}
            </span>
          </div>

          {/* Right Column: Interactive Test Controls & Telemetry */}
          <div className="lg:col-span-7 space-y-5">
            {/* Control Panel Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-semibold text-white">Manual Test Dispatch Runner</h3>
                <span className="text-xs font-mono text-indigo-400">
                  {config.autoInputDelayMs}ms Step Delay
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Target Platform</label>
                  <select
                    value={selectedPlatform}
                    onChange={e => setSelectedPlatform(e.target.value as PlatformType)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {Object.entries(SUPPORTED_PLATFORMS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.displayName} ({v.packageName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Test Recipient</label>
                  <input
                    type="text"
                    value={testRecipient}
                    onChange={e => setTestRecipient(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Message Content</label>
                <input
                  type="text"
                  value={testMessage}
                  onChange={e => setTestMessage(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                onClick={runLiveTest}
                disabled={isSimulating}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/30"
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing Accessibility Protocol...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Execute Test Dispatch (Simulated Device)</span>
                  </>
                )}
              </button>
            </div>

            {/* Accessibility Daemon Settings */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white mb-2">Service Configuration</h3>

              <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div>
                  <div className="text-xs font-medium text-slate-200">Battery Optimization Whitelist</div>
                  <p className="text-[11px] text-slate-500">Prevents Android OS Doze mode from sleeping the scheduler daemon.</p>
                </div>
                <button
                  onClick={handleToggleBattery}
                  className={`px-3 py-1 rounded text-[11px] font-semibold transition-colors ${
                    config.batteryOptimizationWhitelisted
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {config.batteryOptimizationWhitelisted ? 'Whitelisted' : 'Standard'}
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div>
                  <div className="text-xs font-medium text-slate-200">Keyguard Wake Lock (Screen Turn On)</div>
                  <p className="text-[11px] text-slate-500">Automatically wakes the display when a scheduled task is triggered.</p>
                </div>
                <button
                  onClick={handleToggleWake}
                  className={`px-3 py-1 rounded text-[11px] font-semibold transition-colors ${
                    config.keyguardWakeEnabled
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {config.keyguardWakeEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-200">UI Interaction Speed (Delay ms)</span>
                  <span className="font-mono text-indigo-400">{config.autoInputDelayMs} ms</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="1200"
                  step="50"
                  value={config.autoInputDelayMs}
                  onChange={e => handleDelayChange(parseInt(e.target.value, 10))}
                  className="w-full accent-indigo-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                  <span>Fast (200ms)</span>
                  <span>Recommended (450ms)</span>
                  <span>Safe (1200ms)</span>
                </div>
              </div>
            </div>

            {/* Live Trace Stream */}
            {simulatedLogs.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <h3 className="text-xs font-semibold text-slate-300 mb-2.5 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Real-time Accessibility Execution Log</span>
                </h3>
                <div className="space-y-1.5 max-h-48 overflow-y-auto font-mono text-[11px]">
                  {simulatedLogs.map((l, idx) => (
                    <div key={idx} className="p-1.5 bg-slate-950 border border-slate-800/80 rounded flex items-center justify-between text-slate-300">
                      <div className="flex items-center gap-2">
                        <span className="text-indigo-400 uppercase font-semibold">[{l.stage}]</span>
                        <span className="truncate max-w-sm">{l.detail}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">+{l.durationMs}ms</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'nodes' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white">AccessibilityNodeInfo Tree Hierarchy</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Exact view IDs and layout nodes parsed by the accessibility service for {platformInfo?.displayName}.
              </p>
            </div>
            <select
              value={selectedPlatform}
              onChange={e => setSelectedPlatform(e.target.value as PlatformType)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
            >
              {Object.entries(SUPPORTED_PLATFORMS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.displayName}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                  <th className="py-2.5 px-3">View Resource ID</th>
                  <th className="py-2.5 px-3">Class Name</th>
                  <th className="py-2.5 px-3">Sample Text / Description</th>
                  <th className="py-2.5 px-3">Actions Supported</th>
                  <th className="py-2.5 px-3">Screen Bounds</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {inspectedNodes.map((node, i) => (
                  <tr key={i} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2 px-3 text-indigo-300 font-semibold">{node.nodeId}</td>
                    <td className="py-2 px-3 text-slate-400">{node.className}</td>
                    <td className="py-2 px-3 text-slate-200 font-sans">
                      {node.text || node.contentDescription || '—'}
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex gap-1">
                        {node.isClickable && (
                          <span className="bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded text-[10px]">
                            CLICK
                          </span>
                        )}
                        {node.isEditable && (
                          <span className="bg-sky-950 text-sky-400 px-1.5 py-0.5 rounded text-[10px]">
                            SET_TEXT
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 px-3 text-slate-500">
                      [{node.bounds.x},{node.bounds.y} - {node.bounds.width}x{node.bounds.height}]
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'companion_setup' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-white">Android Companion Bridge Integration</h3>
            <p className="text-xs text-slate-400 mt-1">
              Connect your physical Android smartphone or tablet to allow this web app to autonomously control WhatsApp, Telegram, Instagram, and SMS.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
                <Terminal className="w-4 h-4" />
                <span>1. ADB Terminal Command to Enable Accessibility Service</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Connect your device via USB with USB Debugging enabled, then run:
              </p>
              <div className="p-2.5 bg-black/80 rounded border border-slate-800 font-mono text-[11px] text-emerald-400 select-all overflow-x-auto">
                adb shell settings put secure enabled_accessibility_services io.autoflow.dispatch/.AutoFlowAccessibilityService
              </div>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1">
                <Code2 className="w-4 h-4" />
                <span>2. accessibility_service_config.xml Configuration</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2">
                Service manifest flags required for full keyguard wake and node interaction:
              </p>
              <pre className="p-3 bg-black/80 rounded border border-slate-800 font-mono text-[10px] text-slate-300 overflow-x-auto leading-relaxed">
{`<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged|typeWindowContentChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:notificationTimeout="100"
    android:canRetrieveWindowContent="true"
    android:canPerformGestures="true"
    android:canRequestFilterKeyEvents="true"
    android:accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows|flagIncludeNotImportantViews"
    android:description="@string/accessibility_service_description" />`}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
