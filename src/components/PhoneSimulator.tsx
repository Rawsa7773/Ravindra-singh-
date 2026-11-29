import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BellOff,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Plus,
  Power,
  Search,
  Shield,
  Sun,
  Trash2,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  ActionType,
  PermissionState,
  SimulatedInstalledApp,
  TriggerAction,
  TriggerRule,
} from '../types/trigger';
import { SIMULATED_INSTALLED_APPS, summarizeActions } from '../data/mockInstalledApps';

interface PhoneSimulatorProps {
  rules: TriggerRule[];
  permissions: PermissionState;
  onTogglePermission: (key: keyof PermissionState) => void;
  onToggleRule: (ruleId: string) => void;
  onDeleteRule: (ruleId: string) => void;
  onSaveRule: (rule: TriggerRule) => void;
}

function AppBadge({
  app,
  size = 'md',
}: {
  app?: SimulatedInstalledApp;
  size?: 'sm' | 'md';
}) {
  const dim = size === 'sm' ? 'w-9 h-9 text-xs rounded-xl' : 'w-11 h-11 text-xs rounded-xl';
  if (!app) {
    return (
      <div
        className={`${dim} bg-[#30324A] border border-[#3C3E58] flex items-center justify-center text-[#94A3B8] font-semibold shrink-0`}
      >
        APP
      </div>
    );
  }
  return (
    <div
      className={`${dim} flex items-center justify-center font-bold text-white shrink-0 shadow-sm`}
      style={{ backgroundColor: app.accentBg }}
    >
      {app.shortLabel}
    </div>
  );
}

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({
  rules,
  permissions,
  onTogglePermission,
  onToggleRule,
  onDeleteRule,
  onSaveRule,
}) => {
  const [screen, setScreen] = useState<'home' | 'editor'>('home');
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);

  // Editor state
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [selectedTriggerApp, setSelectedTriggerApp] = useState<SimulatedInstalledApp | null>(null);
  const [actions, setActions] = useState<TriggerAction[]>([]);
  const [showAddActionMenu, setShowAddActionMenu] = useState(false);

  // Bottom sheet state
  const [pickerMode, setPickerMode] = useState<'trigger' | string | null>(null);
  const [appSearch, setAppSearch] = useState('');

  const allCoreGranted =
    permissions.isAccessibilityEnabled &&
    permissions.isDndPolicyGranted &&
    permissions.isWriteSettingsGranted;

  const missingPermissionsCount = [
    permissions.isAccessibilityEnabled,
    permissions.isDndPolicyGranted,
    permissions.isWriteSettingsGranted,
  ].filter((granted) => !granted).length;

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    if (!q) return SIMULATED_INSTALLED_APPS;
    return SIMULATED_INSTALLED_APPS.filter(
      (app) =>
        app.appName.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q)
    );
  }, [appSearch]);

  const openCreateEditor = () => {
    setEditingRuleId(null);
    setSelectedTriggerApp(null);
    setActions([
      {
        id: `act-${Date.now()}`,
        type: 'MEDIA_VOLUME',
        volumePercent: 60,
        enableDnd: true,
        targetPackageName: '',
        targetAppName: '',
        brightnessPercent: 75,
      },
    ]);
    setShowAddActionMenu(false);
    setScreen('editor');
  };

  const openEditEditor = (rule: TriggerRule) => {
    const matched =
      SIMULATED_INSTALLED_APPS.find((a) => a.packageName === rule.triggerPackageName) || {
        appName: rule.triggerAppName,
        packageName: rule.triggerPackageName,
        shortLabel: rule.triggerAppName.slice(0, 2).toUpperCase(),
        accentBg: '#6366F1',
      };
    setEditingRuleId(rule.id);
    setSelectedTriggerApp(matched);
    setActions(rule.actions.map((a) => ({ ...a })));
    setShowAddActionMenu(false);
    setScreen('editor');
  };

  const handleAddAction = (type: ActionType) => {
    const newAction: TriggerAction = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      volumePercent: 50,
      enableDnd: true,
      targetPackageName: '',
      targetAppName: '',
      brightnessPercent: 75,
    };
    setActions((prev) => [...prev, newAction]);
    setShowAddActionMenu(false);
  };

  const handleUpdateAction = (updated: TriggerAction) => {
    setActions((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleRemoveAction = (id: string) => {
    setActions((prev) => prev.filter((a) => a.id !== id));
  };

  const canSave = selectedTriggerApp !== null && actions.length > 0;

  const handleSave = () => {
    if (!selectedTriggerApp || actions.length === 0) return;
    const existing = rules.find((r) => r.id === editingRuleId);
    onSaveRule({
      id: editingRuleId || `rule-${Date.now()}`,
      triggerPackageName: selectedTriggerApp.packageName,
      triggerAppName: selectedTriggerApp.appName,
      actions,
      isEnabled: existing ? existing.isEnabled : true,
      lastTriggeredAt: existing?.lastTriggeredAt,
    });
    setScreen('home');
  };

  return (
    <div className="mx-auto w-full max-w-[380px] rounded-[38px] border-[6px] border-[#2C2E43] bg-[#1E1F29] shadow-2xl overflow-hidden relative flex flex-col h-[740px]">
      {/* Android Status Bar */}
      <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-medium text-[#94A3B8] bg-[#1E1F29] shrink-0 tabular-nums">
        <span>09:41</span>
        <div className="w-16 h-4 rounded-full bg-[#13141C]" />
        <span>5G · 94%</span>
      </div>

      {/* Screen Content */}
      {screen === 'home' ? (
        <div className="flex-1 flex flex-col min-h-0 relative">
          {/* TopAppBar */}
          <div className="px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#06B6D4] flex items-center justify-center text-white">
                <Zap className="w-4 h-4" />
              </div>
              <span className="font-display text-lg font-bold text-[#F8FAFC]">
                TriggerApp
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowPermissionDialog(true)}
              className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#28293D] transition-colors cursor-pointer"
              aria-label="Open permissions checklist"
            >
              <Shield
                className={`w-5 h-5 ${
                  allCoreGranted ? 'text-emerald-400' : 'text-[#06B6D4]'
                }`}
              />
            </button>
          </div>

          {/* Scrollable Home Body */}
          <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3.5">
            {/* Master Accessibility Service Card */}
            <button
              type="button"
              onClick={() => onTogglePermission('isAccessibilityEnabled')}
              className={`w-full text-left rounded-[20px] bg-[#28293D] p-4 border transition-colors cursor-pointer ${
                permissions.isAccessibilityEnabled
                  ? 'border-[#06B6D4]/50'
                  : 'border-[#3C3E58]'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    permissions.isAccessibilityEnabled
                      ? 'bg-gradient-to-r from-[#A855F7] to-[#06B6D4] text-white'
                      : 'bg-[#30324A] text-[#94A3B8]'
                  }`}
                >
                  <Power className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold text-[#F8FAFC]">
                    Accessibility Service:{' '}
                    {permissions.isAccessibilityEnabled ? 'ON' : 'OFF'}
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${
                      permissions.isAccessibilityEnabled
                        ? 'text-[#06B6D4]'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {permissions.isAccessibilityEnabled
                      ? `Monitoring foreground apps · ${
                          rules.filter((r) => r.isEnabled).length
                        } active rule(s)`
                      : 'Tap to toggle Accessibility Service simulation'}
                  </div>
                </div>
              </div>
            </button>

            {/* Permission Onboarding Banner */}
            {!allCoreGranted && (
              <button
                type="button"
                onClick={() => setShowPermissionDialog(true)}
                className="w-full text-left rounded-2xl bg-[#28293D] border border-amber-500/50 p-3.5 flex items-center gap-3 cursor-pointer hover:bg-[#2F3047] transition-colors"
              >
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[#F8FAFC] tabular-nums">
                    Permissions Needed ({missingPermissionsCount})
                  </div>
                  <div className="text-[11px] text-[#94A3B8] truncate mt-0.5">
                    Tap to grant Accessibility, DND &amp; System Settings
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
              </button>
            )}

            {/* Section Header */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-semibold text-[#F8FAFC]">
                Active Triggers
              </span>
              <span className="text-xs text-[#94A3B8] tabular-nums">
                {rules.length} rules
              </span>
            </div>

            {/* Rules List */}
            {rules.length === 0 ? (
              <button
                type="button"
                onClick={openCreateEditor}
                className="w-full rounded-[18px] bg-[#28293D] border border-[#3C3E58] p-6 text-center cursor-pointer hover:border-[#A855F7]/60 transition-colors"
              >
                <div className="text-sm font-semibold text-[#F8FAFC]">
                  No trigger rules yet
                </div>
                <div className="text-xs text-[#94A3B8] mt-1">
                  Tap + to pick an app and automate volume, DND, brightness, or
                  app chaining.
                </div>
              </button>
            ) : (
              <div className="space-y-2.5">
                {rules.map((rule) => {
                  const appInfo = SIMULATED_INSTALLED_APPS.find(
                    (a) => a.packageName === rule.triggerPackageName
                  );
                  return (
                    <div
                      key={rule.id}
                      className="rounded-[18px] bg-[#28293D] border border-[#3C3E58] p-3 flex items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => openEditEditor(rule)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <AppBadge app={appInfo} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-[#F8FAFC] truncate">
                              {rule.triggerAppName}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
                          </div>
                          <div className="text-xs text-[#06B6D4] truncate mt-0.5 tabular-nums">
                            {summarizeActions(rule)}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteRule(rule.id)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-rose-400 hover:bg-[#30324A] transition-colors shrink-0 cursor-pointer"
                        aria-label={`Delete ${rule.triggerAppName} rule`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={rule.isEnabled}
                        onClick={() => onToggleRule(rule.id)}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                          rule.isEnabled ? 'bg-[#A855F7]' : 'bg-[#30324A]'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                            rule.isEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Gradient Floating Action Button (+) */}
          <button
            type="button"
            onClick={openCreateEditor}
            aria-label="Create new trigger rule"
            className="absolute bottom-5 right-5 w-14 h-14 rounded-full bg-gradient-to-r from-[#A855F7] to-[#06B6D4] text-white shadow-lg shadow-[#A855F7]/25 flex items-center justify-center hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      ) : (
        /* SCREEN 2: CREATE / EDIT TRIGGER */
        <div className="flex-1 flex flex-col min-h-0 relative">
          {/* Top Bar */}
          <div className="px-3 py-2.5 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-[#28293D] transition-colors cursor-pointer"
              aria-label="Back to triggers"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-display text-lg font-bold text-[#F8FAFC]">
              {editingRuleId ? 'Edit Trigger' : 'Create Trigger'}
            </span>
          </div>

          {/* Editor Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
            {/* IF Card */}
            <div className="rounded-[18px] bg-[#28293D] border border-[#A855F7]/50 p-4">
              <div className="text-xs font-bold text-[#A855F7]">
                IF — App Opens in Foreground
              </div>
              <button
                type="button"
                onClick={() => {
                  setAppSearch('');
                  setPickerMode('trigger');
                }}
                className="mt-3 w-full rounded-xl bg-[#30324A] p-3 flex items-center gap-3 text-left hover:bg-[#383A56] transition-colors cursor-pointer"
              >
                {selectedTriggerApp ? (
                  <>
                    <AppBadge app={selectedTriggerApp} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#F8FAFC] truncate">
                        {selectedTriggerApp.appName}
                      </div>
                      <div className="text-[11px] font-mono text-[#94A3B8] truncate">
                        {selectedTriggerApp.packageName}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1">
                    <div className="text-sm font-medium text-[#F8FAFC]">
                      Tap to choose an installed app
                    </div>
                    <div className="text-[11px] text-[#94A3B8] mt-0.5">
                      Searches all launchable apps on your device
                    </div>
                  </div>
                )}
                <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
              </button>
            </div>

            {/* THEN Header + Add Action Button */}
            <div className="flex items-center justify-between relative">
              <div>
                <div className="text-xs font-bold text-[#06B6D4]">
                  THEN — Execute Actions
                </div>
                <div className="text-[11px] text-[#94A3B8]">
                  Runs in sequence when app opens
                </div>
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowAddActionMenu((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-[#30324A] hover:bg-[#3A3D58] text-xs font-medium text-[#F8FAFC] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#06B6D4]" />
                  <span>Add</span>
                </button>
                {showAddActionMenu && (
                  <div className="absolute right-0 mt-1.5 w-52 rounded-xl bg-[#30324A] border border-[#3C3E58] shadow-xl py-1.5 z-20">
                    <button
                      type="button"
                      onClick={() => handleAddAction('MEDIA_VOLUME')}
                      className="w-full px-3 py-2 text-left text-xs text-[#F8FAFC] hover:bg-[#3A3D58] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[#A855F7]" />
                      <span>Media Volume Control</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddAction('DND_TOGGLE')}
                      className="w-full px-3 py-2 text-left text-xs text-[#F8FAFC] hover:bg-[#3A3D58] flex items-center gap-2.5 cursor-pointer"
                    >
                      <BellOff className="w-4 h-4 text-[#06B6D4]" />
                      <span>Do Not Disturb Toggle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddAction('LAUNCH_APP')}
                      className="w-full px-3 py-2 text-left text-xs text-[#F8FAFC] hover:bg-[#3A3D58] flex items-center gap-2.5 cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4 text-[#A855F7]" />
                      <span>Launch Another App</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddAction('SCREEN_BRIGHTNESS')}
                      className="w-full px-3 py-2 text-left text-xs text-[#F8FAFC] hover:bg-[#3A3D58] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Sun className="w-4 h-4 text-[#06B6D4]" />
                      <span>Screen Brightness</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* THEN Action List */}
            <div className="space-y-3">
              {actions.map((action) => {
                const targetApp = SIMULATED_INSTALLED_APPS.find(
                  (a) => a.packageName === action.targetPackageName
                );
                return (
                  <div
                    key={action.id}
                    className="rounded-[18px] bg-[#28293D] border border-[#3C3E58] p-4"
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                        {action.type === 'MEDIA_VOLUME' && (
                          <>
                            <Volume2 className="w-4 h-4 text-[#A855F7]" />
                            <span>Media Volume</span>
                          </>
                        )}
                        {action.type === 'DND_TOGGLE' && (
                          <>
                            <BellOff className="w-4 h-4 text-[#06B6D4]" />
                            <span>Do Not Disturb</span>
                          </>
                        )}
                        {action.type === 'LAUNCH_APP' && (
                          <>
                            <ExternalLink className="w-4 h-4 text-[#A855F7]" />
                            <span>App Chaining</span>
                          </>
                        )}
                        {action.type === 'SCREEN_BRIGHTNESS' && (
                          <>
                            <Sun className="w-4 h-4 text-[#06B6D4]" />
                            <span>Screen Brightness</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAction(action.id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#30324A] cursor-pointer"
                        aria-label="Remove action"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {action.type === 'MEDIA_VOLUME' && (
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                          <span className="text-[#94A3B8]">STREAM_MUSIC Level</span>
                          <span className="font-semibold text-[#06B6D4]">
                            {action.volumePercent}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={action.volumePercent}
                          onChange={(e) =>
                            handleUpdateAction({
                              ...action,
                              volumePercent: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#A855F7] cursor-pointer"
                        />
                      </div>
                    )}

                    {action.type === 'DND_TOGGLE' && (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#F8FAFC]">
                          {action.enableDnd
                            ? 'Enable Do Not Disturb'
                            : 'Disable Do Not Disturb'}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={action.enableDnd}
                          onClick={() =>
                            handleUpdateAction({
                              ...action,
                              enableDnd: !action.enableDnd,
                            })
                          }
                          className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                            action.enableDnd ? 'bg-[#A855F7]' : 'bg-[#30324A]'
                          }`}
                        >
                          <span
                            className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                              action.enableDnd ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    )}

                    {action.type === 'LAUNCH_APP' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppSearch('');
                          setPickerMode(action.id);
                        }}
                        className="w-full rounded-xl bg-[#30324A] p-2.5 flex items-center gap-2.5 text-left hover:bg-[#383A56] transition-colors cursor-pointer"
                      >
                        <AppBadge app={targetApp} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-[#F8FAFC] truncate">
                            {action.targetAppName || 'Select secondary app'}
                          </div>
                          <div className="text-[11px] font-mono text-[#94A3B8] truncate">
                            {action.targetPackageName || 'Tap to browse installed apps'}
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                      </button>
                    )}

                    {action.type === 'SCREEN_BRIGHTNESS' && (
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                          <span className="text-[#94A3B8]">Brightness Level</span>
                          <span className="font-semibold text-[#06B6D4]">
                            {action.brightnessPercent}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={100}
                          value={action.brightnessPercent}
                          onChange={(e) =>
                            handleUpdateAction({
                              ...action,
                              brightnessPercent: Number(e.target.value),
                            })
                          }
                          className="w-full accent-[#06B6D4] cursor-pointer"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Bar: Cancel + Gradient Save Trigger */}
          <div className="px-4 py-3 border-t border-[#3C3E58] bg-[#1E1F29] flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="flex-1 h-11 rounded-xl border border-[#3C3E58] text-sm font-medium text-[#F8FAFC] hover:bg-[#28293D] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSave}
              onClick={handleSave}
              className={`flex-[1.4] h-11 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                canSave
                  ? 'bg-gradient-to-r from-[#A855F7] to-[#06B6D4] text-white hover:brightness-110'
                  : 'bg-[#30324A] text-[#94A3B8] cursor-not-allowed'
              }`}
            >
              Save Trigger
            </button>
          </div>
        </div>
      )}

      {/* Searchable Installed Apps Bottom Sheet */}
      {pickerMode !== null && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex flex-col justify-end z-30">
          <div className="bg-[#28293D] rounded-t-3xl border-t border-[#3C3E58] flex flex-col max-h-[78%]">
            <div className="w-10 h-1 rounded-full bg-[#3C3E58] mx-auto my-2.5" />
            <div className="px-4 pb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#F8FAFC]">
                {pickerMode === 'trigger'
                  ? 'Select Trigger App (IF)'
                  : 'Select App to Launch (THEN)'}
              </span>
              <button
                type="button"
                onClick={() => setPickerMode(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-white cursor-pointer"
                aria-label="Close app picker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-4 pb-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search installed apps or package..."
                  className="w-full bg-[#1E1F29] border border-[#3C3E58] focus:border-[#A855F7] rounded-xl pl-9 pr-3 py-2 text-xs text-[#F8FAFC] placeholder-[#94A3B8] outline-none"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-1">
              {filteredApps.map((app) => (
                <button
                  key={app.packageName}
                  type="button"
                  onClick={() => {
                    if (pickerMode === 'trigger') {
                      setSelectedTriggerApp(app);
                    } else {
                      const target = actions.find((a) => a.id === pickerMode);
                      if (target) {
                        handleUpdateAction({
                          ...target,
                          targetPackageName: app.packageName,
                          targetAppName: app.appName,
                        });
                      }
                    }
                    setPickerMode(null);
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#30324A] transition-colors text-left cursor-pointer"
                >
                  <AppBadge app={app} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[#F8FAFC] truncate">
                      {app.appName}
                    </div>
                    <div className="text-[11px] font-mono text-[#94A3B8] truncate">
                      {app.packageName}
                    </div>
                  </div>
                </button>
              ))}
              {filteredApps.length === 0 && (
                <div className="py-8 text-center text-xs text-[#94A3B8]">
                  No matching installed apps found
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Permission Onboarding Checklist Dialog */}
      {showPermissionDialog && (
        <div className="absolute inset-0 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4 z-40">
          <div className="w-full rounded-2xl bg-[#28293D] border border-[#3C3E58] p-4 space-y-3 shadow-2xl">
            <div className="text-base font-bold text-[#F8FAFC]">
              System Permissions Setup
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Toggle simulated Android permissions below to test how
              TriggerApp handles missing or granted system policies.
            </p>
            <div className="space-y-2">
              {[
                {
                  key: 'isAccessibilityEnabled' as const,
                  title: 'Accessibility Service',
                  desc: 'Detects when trigger apps open in foreground.',
                  granted: permissions.isAccessibilityEnabled,
                },
                {
                  key: 'isDndPolicyGranted' as const,
                  title: 'Do Not Disturb Access',
                  desc: 'ACCESS_NOTIFICATION_POLICY for DND actions.',
                  granted: permissions.isDndPolicyGranted,
                },
                {
                  key: 'isWriteSettingsGranted' as const,
                  title: 'Modify System Settings',
                  desc: 'WRITE_SETTINGS for screen brightness control.',
                  granted: permissions.isWriteSettingsGranted,
                },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onTogglePermission(item.key)}
                  className="w-full rounded-xl bg-[#30324A] p-3 flex items-center justify-between gap-2 text-left hover:bg-[#383A56] transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F8FAFC]">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#94A3B8] mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  {item.granted ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="text-xs font-semibold text-[#A855F7] shrink-0">
                      Grant
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowPermissionDialog(false)}
                className="px-4 py-2 rounded-xl bg-[#A855F7] text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
