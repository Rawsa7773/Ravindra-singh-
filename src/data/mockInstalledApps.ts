import { SimulatedInstalledApp, TriggerRule } from '../types/trigger';

export const SIMULATED_INSTALLED_APPS: SimulatedInstalledApp[] = [
  {
    appName: 'Spotify',
    packageName: 'com.spotify.music',
    shortLabel: 'SP',
    accentBg: '#16A34A',
  },
  {
    appName: 'YouTube',
    packageName: 'com.google.android.youtube',
    shortLabel: 'YT',
    accentBg: '#DC2626',
  },
  {
    appName: 'Kindle',
    packageName: 'com.amazon.kindle',
    shortLabel: 'KN',
    accentBg: '#2563EB',
  },
  {
    appName: 'Google Maps',
    packageName: 'com.google.android.apps.maps',
    shortLabel: 'GM',
    accentBg: '#0EA5E9',
  },
  {
    appName: 'Strava',
    packageName: 'com.strava',
    shortLabel: 'ST',
    accentBg: '#EA580C',
  },
  {
    appName: 'Netflix',
    packageName: 'com.netflix.mediaclient',
    shortLabel: 'NF',
    accentBg: '#B91C1C',
  },
  {
    appName: 'Slack',
    packageName: 'com.Slack',
    shortLabel: 'SL',
    accentBg: '#7C3AED',
  },
  {
    appName: 'Instagram',
    packageName: 'com.instagram.android',
    shortLabel: 'IG',
    accentBg: '#DB2777',
  },
  {
    appName: 'Waze',
    packageName: 'com.waze',
    shortLabel: 'WZ',
    accentBg: '#0891B2',
  },
  {
    appName: 'Camera',
    packageName: 'com.android.camera2',
    shortLabel: 'CM',
    accentBg: '#475569',
  },
];

export const INITIAL_RULES: TriggerRule[] = [
  {
    id: 'rule-1',
    triggerPackageName: 'com.spotify.music',
    triggerAppName: 'Spotify',
    isEnabled: true,
    actions: [
      {
        id: 'act-1',
        type: 'MEDIA_VOLUME',
        volumePercent: 75,
        enableDnd: false,
        targetPackageName: '',
        targetAppName: '',
        brightnessPercent: 70,
      },
      {
        id: 'act-2',
        type: 'LAUNCH_APP',
        volumePercent: 50,
        enableDnd: false,
        targetPackageName: 'com.waze',
        targetAppName: 'Waze',
        brightnessPercent: 70,
      },
    ],
  },
  {
    id: 'rule-2',
    triggerPackageName: 'com.amazon.kindle',
    triggerAppName: 'Kindle',
    isEnabled: true,
    actions: [
      {
        id: 'act-3',
        type: 'DND_TOGGLE',
        volumePercent: 50,
        enableDnd: true,
        targetPackageName: '',
        targetAppName: '',
        brightnessPercent: 70,
      },
      {
        id: 'act-4',
        type: 'SCREEN_BRIGHTNESS',
        volumePercent: 50,
        enableDnd: true,
        targetPackageName: '',
        targetAppName: '',
        brightnessPercent: 30,
      },
    ],
  },
];

export function summarizeActions(rule: TriggerRule): string {
  if (rule.actions.length === 0) return 'No actions configured';
  return rule.actions
    .map((a) => {
      switch (a.type) {
        case 'MEDIA_VOLUME':
          return `Volume ${a.volumePercent}%`;
        case 'DND_TOGGLE':
          return a.enableDnd ? 'DND On' : 'DND Off';
        case 'LAUNCH_APP':
          return a.targetAppName ? `Launch ${a.targetAppName}` : 'Launch App';
        case 'SCREEN_BRIGHTNESS':
          return `Brightness ${a.brightnessPercent}%`;
      }
    })
    .join(' · ');
}
