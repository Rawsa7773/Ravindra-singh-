export type ActionType =
  | 'MEDIA_VOLUME'
  | 'DND_TOGGLE'
  | 'LAUNCH_APP'
  | 'SCREEN_BRIGHTNESS';

export interface TriggerAction {
  id: string;
  type: ActionType;
  volumePercent: number;
  enableDnd: boolean;
  targetPackageName: string;
  targetAppName: string;
  brightnessPercent: number;
}

export interface TriggerRule {
  id: string;
  triggerPackageName: string;
  triggerAppName: string;
  actions: TriggerAction[];
  isEnabled: boolean;
  lastTriggeredAt?: number;
}

export interface SimulatedInstalledApp {
  appName: string;
  packageName: string;
  shortLabel: string;
  accentBg: string;
}

export interface PermissionState {
  isAccessibilityEnabled: boolean;
  isDndPolicyGranted: boolean;
  isWriteSettingsGranted: boolean;
}

export interface DeviceState {
  foregroundPackage: string;
  foregroundAppName: string;
  mediaVolumePercent: number;
  dndEnabled: boolean;
  brightnessPercent: number;
}

export interface SimulationLogEntry {
  id: string;
  timestamp: string;
  event: string;
  detail: string;
  outcome: 'triggered' | 'skipped' | 'blocked';
}
