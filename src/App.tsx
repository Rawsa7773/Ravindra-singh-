import { useState } from 'react';
import {
  BellOff,
  Download,
  Home,
  RotateCcw,
  Smartphone,
  Sun,
  Volume2,
} from 'lucide-react';
import {
  DeviceState,
  PermissionState,
  SimulationLogEntry,
  TriggerRule,
} from './types/trigger';
import {
  INITIAL_RULES,
  SIMULATED_INSTALLED_APPS,
} from './data/mockInstalledApps';
import { downloadAndroidProjectZip } from './data/androidFiles';
import { PhoneSimulator } from './components/PhoneSimulator';
import { SourceExplorer } from './components/SourceExplorer';
import { ApkBuildGuide } from './components/ApkBuildGuide';

type ActiveTab = 'simulator' | 'source' | 'apk';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');

  const [rules, setRules] = useState<TriggerRule[]>(INITIAL_RULES);
  const [permissions, setPermissions] = useState<PermissionState>({
    isAccessibilityEnabled: true,
    isDndPolicyGranted: true,
    isWriteSettingsGranted: true,
  });

  const [deviceState, setDeviceState] = useState<DeviceState>({
    foregroundPackage: 'com.google.android.apps.nexuslauncher',
    foregroundAppName: 'Pixel Launcher',
    mediaVolumePercent: 40,
    dndEnabled: false,
    brightnessPercent: 60,
  });

  const [eventLog, setEventLog] = useState<SimulationLogEntry[]>([]);

  const appendLog = (
    event: string,
    detail: string,
    outcome: SimulationLogEntry['outcome']
  ) => {
    const timestamp = new Date().toLocaleTimeString([], {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setEventLog((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp,
        event,
        detail,
        outcome,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const handleTogglePermission = (key: keyof PermissionState) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleToggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, isEnabled: !r.isEnabled } : r))
    );
  };

  const handleDeleteRule = (ruleId: string) => {
    setRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  const handleSaveRule = (saved: TriggerRule) => {
    setRules((prev) => {
      const exists = prev.some((r) => r.id === saved.id);
      if (exists) {
        return prev.map((r) => (r.id === saved.id ? saved : r));
      }
      return [saved, ...prev];
    });
  };

  const simulateForegroundApp = (packageName: string, appName: string) => {
    if (!permissions.isAccessibilityEnabled) {
      setDeviceState((prev) => ({
        ...prev,
        foregroundPackage: packageName,
        foregroundAppName: appName,
      }));
      appendLog(
        `Opened ${appName}`,
        'Accessibility Service is OFF — no triggers evaluated.',
        'blocked'
      );
      return;
    }

    if (deviceState.foregroundPackage === packageName) {
      appendLog(
        `Window event in ${appName}`,
        'Session deduplicated (already active foreground package).',
        'skipped'
      );
      return;
    }

    const matchingRules = rules.filter(
      (r) => r.isEnabled && r.triggerPackageName === packageName
    );

    let nextVolume = deviceState.mediaVolumePercent;
    let nextDnd = deviceState.dndEnabled;
    let nextBrightness = deviceState.brightnessPercent;
    let nextPkg = packageName;
    let nextAppName = appName;

    if (matchingRules.length === 0) {
      setDeviceState((prev) => ({
        ...prev,
        foregroundPackage: packageName,
        foregroundAppName: appName,
      }));
      appendLog(
        `Foreground: ${appName}`,
        `No enabled rule matched ${packageName}.`,
        'skipped'
      );
      return;
    }

    const executedSummaries: string[] = [];
    const skippedNotes: string[] = [];

    for (const rule of matchingRules) {
      for (const action of rule.actions) {
        if (action.type === 'MEDIA_VOLUME') {
          nextVolume = action.volumePercent;
          executedSummaries.push(`Volume ${action.volumePercent}%`);
        } else if (action.type === 'DND_TOGGLE') {
          if (permissions.isDndPolicyGranted) {
            nextDnd = action.enableDnd;
            executedSummaries.push(action.enableDnd ? 'DND On' : 'DND Off');
          } else {
            skippedNotes.push('DND skipped (missing ACCESS_NOTIFICATION_POLICY)');
          }
        } else if (action.type === 'SCREEN_BRIGHTNESS') {
          if (permissions.isWriteSettingsGranted) {
            nextBrightness = action.brightnessPercent;
            executedSummaries.push(`Brightness ${action.brightnessPercent}%`);
          } else {
            skippedNotes.push('Brightness skipped (missing WRITE_SETTINGS)');
          }
        } else if (action.type === 'LAUNCH_APP' && action.targetPackageName) {
          nextPkg = action.targetPackageName;
          nextAppName = action.targetAppName || action.targetPackageName;
          executedSummaries.push(`Chained -> ${nextAppName}`);
        }
      }
    }

    setDeviceState({
      foregroundPackage: nextPkg,
      foregroundAppName: nextAppName,
      mediaVolumePercent: nextVolume,
      dndEnabled: nextDnd,
      brightnessPercent: nextBrightness,
    });

    const summaryText = [
      ...executedSummaries,
      ...skippedNotes,
    ].join(' · ');

    appendLog(
      `Triggered: ${appName}`,
      summaryText || 'Rule matched with no executable actions.',
      executedSummaries.length > 0 ? 'triggered' : 'blocked'
    );
  };

  return (
    <div className="min-h-screen bg-[#161722] text-[#F8FAFC] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-[#2D2F45] bg-[#1A1B27]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
          >
            TriggerApp
          </button>

          <nav className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'simulator'
                  ? 'text-[#F8FAFC] border-b-2 border-[#06B6D4]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              Interactive Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('source')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'source'
                  ? 'text-[#F8FAFC] border-b-2 border-[#06B6D4]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              Android Source
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('apk')}
              className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                activeTab === 'apk'
                  ? 'text-[#F8FAFC] border-b-2 border-[#06B6D4]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              APK Build Guide
            </button>
          </nav>

          <button
            type="button"
            onClick={() => downloadAndroidProjectZip()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#06B6D4] text-xs font-semibold text-white flex items-center gap-2 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Project (.zip)</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            {/* Concise Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#F8FAFC] max-w-2xl">
                  App-Centric Android Automation Studio
                </h1>
                <p className="text-sm text-[#94A3B8] mt-1 max-w-2xl">
                  Test TriggerApp&apos;s Jetpack Compose screens on the left,
                  simulate foreground app switches on the right, or export the
                  complete 30-file Kotlin + Room project to build your APK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('apk')}
                className="text-xs font-medium text-[#06B6D4] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
              >
                How to compile APK from .zip &rarr;
              </button>
            </div>

            {/* Dual-Column Studio Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Interactive Android Device Preview */}
              <div className="lg:col-span-5">
                <PhoneSimulator
                  rules={rules}
                  permissions={permissions}
                  onTogglePermission={handleTogglePermission}
                  onToggleRule={handleToggleRule}
                  onDeleteRule={handleDeleteRule}
                  onSaveRule={handleSaveRule}
                />
              </div>

              {/* Right: Foreground Event Simulator & Live System State */}
              <div className="lg:col-span-7 space-y-6">
                {/* Simulated Android System State */}
                <section className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-6 space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                        Simulated Device State
                      </h2>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        Foreground:{' '}
                        <span className="text-[#F8FAFC] font-medium">
                          {deviceState.foregroundAppName}
                        </span>{' '}
                        <span className="font-mono text-[#64748B]">
                          ({deviceState.foregroundPackage})
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        simulateForegroundApp(
                          'com.google.android.apps.nexuslauncher',
                          'Pixel Launcher'
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#28293D] border border-[#3C3E58] hover:border-[#06B6D4] text-xs font-medium text-[#F8FAFC] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5 text-[#94A3B8]" />
                      <span>Return to Launcher</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div className="p-3.5 rounded-xl bg-[#242536]">
                      <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                        <Volume2 className="w-4 h-4 text-[#A855F7]" />
                        <span>Media Volume</span>
                      </div>
                      <div className="mt-2 text-xl font-bold text-[#F8FAFC] tabular-nums">
                        {deviceState.mediaVolumePercent}%
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[#161722] overflow-hidden">
                        <div
                          className="h-full bg-[#A855F7] transition-all"
                          style={{ width: `${deviceState.mediaVolumePercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#242536]">
                      <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                        <BellOff className="w-4 h-4 text-[#06B6D4]" />
                        <span>Do Not Disturb</span>
                      </div>
                      <div className="mt-2 text-xl font-bold text-[#F8FAFC]">
                        {deviceState.dndEnabled ? 'Priority Only' : 'All Alerts'}
                      </div>
                      <div className="mt-1.5 text-[11px] text-[#94A3B8]">
                        {permissions.isDndPolicyGranted
                          ? 'Policy access granted'
                          : 'Policy access missing'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#242536]">
                      <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                        <Sun className="w-4 h-4 text-[#06B6D4]" />
                        <span>Screen Brightness</span>
                      </div>
                      <div className="mt-2 text-xl font-bold text-[#F8FAFC] tabular-nums">
                        {deviceState.brightnessPercent}%
                      </div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[#161722] overflow-hidden">
                        <div
                          className="h-full bg-[#06B6D4] transition-all"
                          style={{ width: `${deviceState.brightnessPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Launch App Trigger Simulator */}
                <section className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                        Simulate Foreground App Switch
                      </h2>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        Tap any app to fire{' '}
                        <code className="font-mono text-[#06B6D4]">
                          TYPE_WINDOW_STATE_CHANGED
                        </code>{' '}
                        through <code className="font-mono">AppTriggerService</code>.
                      </p>
                    </div>
                    <Smartphone className="w-4 h-4 text-[#94A3B8] shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {SIMULATED_INSTALLED_APPS.map((app) => {
                      const isCurrent =
                        deviceState.foregroundPackage === app.packageName;
                      const hasRule = rules.some(
                        (r) =>
                          r.isEnabled && r.triggerPackageName === app.packageName
                      );
                      return (
                        <button
                          key={app.packageName}
                          type="button"
                          onClick={() =>
                            simulateForegroundApp(app.packageName, app.appName)
                          }
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#28293D] border-[#06B6D4]'
                              : 'bg-[#242536] border-[#2D2F45] hover:border-[#A855F7]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold text-white"
                              style={{ backgroundColor: app.accentBg }}
                            >
                              {app.shortLabel}
                            </span>
                            {hasRule && (
                              <span className="text-[10px] font-medium text-[#A855F7]">
                                Rule
                              </span>
                            )}
                          </div>
                          <div className="mt-2 text-xs font-medium text-[#F8FAFC] truncate">
                            {app.appName}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Accessibility Event Log */}
                <section className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                      AppTriggerService Execution Log
                    </h2>
                    {eventLog.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setEventLog([])}
                        className="text-xs text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>

                  {eventLog.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[#94A3B8] border border-dashed border-[#2D2F45] rounded-xl">
                      Launch any app above to test foreground detection, session
                      deduplication, and action execution.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#28293D] max-h-60 overflow-y-auto">
                      {eventLog.map((entry) => (
                        <div
                          key={entry.id}
                          className="py-2.5 flex items-start justify-between gap-4 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-[#F8FAFC]">
                              {entry.event}
                            </div>
                            <div className="text-[#94A3B8] mt-0.5">
                              {entry.detail}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div
                              className={`font-medium ${
                                entry.outcome === 'triggered'
                                  ? 'text-emerald-400'
                                  : entry.outcome === 'blocked'
                                  ? 'text-amber-400'
                                  : 'text-[#94A3B8]'
                              }`}
                            >
                              {entry.outcome === 'triggered'
                                ? 'Executed'
                                : entry.outcome === 'blocked'
                                ? 'Blocked'
                                : 'Skipped'}
                            </div>
                            <div className="font-mono text-[11px] text-[#64748B] tabular-nums mt-0.5">
                              {entry.timestamp}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'source' && <SourceExplorer />}
        {activeTab === 'apk' && <ApkBuildGuide />}
      </main>
    </div>
  );
}
