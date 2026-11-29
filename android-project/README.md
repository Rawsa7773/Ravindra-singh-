# TriggerApp (Android Kotlin + Jetpack Compose + Material 3)

App-centric Android automation utility that monitors foreground app transitions via `AccessibilityService` and runs custom system actions stored in Room.

## Included Features
- **Foreground App Detection (`AppTriggerService.kt`)**: Listens to `TYPE_WINDOW_STATE_CHANGED` with active-session deduplication and app-chaining loop protection.
- **Installed Apps Fetcher (`InstalledAppsRepository.kt`)**: Queries all launchable apps with real icons and package names via `PackageManager`.
- **Room Persistence (`TriggerDatabase.kt`, `TriggerRuleDao.kt`, `TriggerRuleEntity.kt`)**: Stores trigger rules and serialized actions locally.
- **System Actions (`ActionExecutor.kt`)**:
  - Media Volume Control (`AudioManager.STREAM_MUSIC`, 0–100%)
  - Do Not Disturb Toggle (`NotificationManager.setInterruptionFilter`)
  - App Chaining (`PackageManager.getLaunchIntentForPackage`)
  - Screen Brightness (`Settings.System.SCREEN_BRIGHTNESS`)
- **Jetpack Compose Material 3 UI**: Dark theme (`#1E1F29` background, `#28293D` cards, `#A855F7` to `#06B6D4` gradient accents).

## Build APK
1. Open the extracted `TriggerApp` folder in **Android Studio** (Ladybug or newer, JDK 17).
2. Let Gradle sync dependencies, then click **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
3. Or push to GitHub and run the included `.github/workflows/build-apk.yml` workflow to download `TriggerApp-debug-apk`.
