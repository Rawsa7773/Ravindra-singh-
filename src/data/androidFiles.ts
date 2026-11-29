import JSZip from 'jszip';

import settingsGradle from '../../android-project/settings.gradle.kts?raw';
import rootBuildGradle from '../../android-project/build.gradle.kts?raw';
import gradleProperties from '../../android-project/gradle.properties?raw';
import appBuildGradle from '../../android-project/app/build.gradle.kts?raw';
import proguardRules from '../../android-project/app/proguard-rules.pro?raw';
import androidManifest from '../../android-project/app/src/main/AndroidManifest.xml?raw';
import accessibilityXml from '../../android-project/app/src/main/res/xml/accessibility_service_config.xml?raw';
import stringsXml from '../../android-project/app/src/main/res/values/strings.xml?raw';
import themesXml from '../../android-project/app/src/main/res/values/themes.xml?raw';
import buildApkWorkflow from '../../android-project/.github/workflows/build-apk.yml?raw';
import readmeMd from '../../android-project/README.md?raw';

import triggerApplicationKt from '../../android-project/app/src/main/java/com/triggerapp/automation/TriggerApplication.kt?raw';
import mainActivityKt from '../../android-project/app/src/main/java/com/triggerapp/automation/MainActivity.kt?raw';
import triggerActionKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/model/TriggerAction.kt?raw';
import actionConvertersKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/local/ActionConverters.kt?raw';
import triggerRuleEntityKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/local/TriggerRuleEntity.kt?raw';
import triggerRuleDaoKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/local/TriggerRuleDao.kt?raw';
import triggerDatabaseKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/local/TriggerDatabase.kt?raw';
import installedAppsRepositoryKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/repository/InstalledAppsRepository.kt?raw';
import triggerRepositoryKt from '../../android-project/app/src/main/java/com/triggerapp/automation/data/repository/TriggerRepository.kt?raw';
import permissionHelperKt from '../../android-project/app/src/main/java/com/triggerapp/automation/util/PermissionHelper.kt?raw';
import actionExecutorKt from '../../android-project/app/src/main/java/com/triggerapp/automation/service/ActionExecutor.kt?raw';
import appTriggerServiceKt from '../../android-project/app/src/main/java/com/triggerapp/automation/service/AppTriggerService.kt?raw';
import triggerViewModelKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/viewmodel/TriggerViewModel.kt?raw';
import colorKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/theme/Color.kt?raw';
import themeKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/theme/Theme.kt?raw';
import appPickerBottomSheetKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/components/AppPickerBottomSheet.kt?raw';
import permissionOnboardingBannerKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/components/PermissionOnboardingBanner.kt?raw';
import homeScreenKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/screens/HomeScreen.kt?raw';
import createEditTriggerScreenKt from '../../android-project/app/src/main/java/com/triggerapp/automation/ui/screens/CreateEditTriggerScreen.kt?raw';

export type ProjectFileCategory = 'Gradle & Config' | 'Data & Room' | 'Services & Utils' | 'Compose UI';

export interface AndroidProjectFile {
  path: string;
  name: string;
  category: ProjectFileCategory;
  language: 'kotlin' | 'xml' | 'gradle' | 'yaml' | 'markdown';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    path: 'app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    category: 'Gradle & Config',
    language: 'gradle',
    description: 'Module Gradle config with Compose Material 3, Room KSP, Coroutines, and Material Icons Extended.',
    content: appBuildGradle,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    category: 'Gradle & Config',
    language: 'xml',
    description: 'Declares QUERY_ALL_PACKAGES, ACCESS_NOTIFICATION_POLICY, WRITE_SETTINGS, and AppTriggerService.',
    content: androidManifest,
  },
  {
    path: 'app/src/main/res/xml/accessibility_service_config.xml',
    name: 'accessibility_service_config.xml',
    category: 'Gradle & Config',
    language: 'xml',
    description: 'Configures TYPE_WINDOW_STATE_CHANGED monitoring without reading sensitive window content.',
    content: accessibilityXml,
  },
  {
    path: 'build.gradle.kts',
    name: 'build.gradle.kts (Root)',
    category: 'Gradle & Config',
    language: 'gradle',
    description: 'Root project plugin versions for AGP 8.7.3, Kotlin 2.0.21, Compose, and KSP.',
    content: rootBuildGradle,
  },
  {
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    category: 'Gradle & Config',
    language: 'gradle',
    description: 'Repository management and :app module registration.',
    content: settingsGradle,
  },
  {
    path: 'gradle.properties',
    name: 'gradle.properties',
    category: 'Gradle & Config',
    language: 'gradle',
    description: 'JVM heap and AndroidX settings.',
    content: gradleProperties,
  },
  {
    path: 'app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    category: 'Gradle & Config',
    language: 'gradle',
    description: 'Release minification keep rules for Room.',
    content: proguardRules,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    category: 'Gradle & Config',
    language: 'xml',
    description: 'App title and Accessibility Service description strings.',
    content: stringsXml,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    name: 'themes.xml',
    category: 'Gradle & Config',
    language: 'xml',
    description: 'Base dark window background and system bar colors (#1E1F29).',
    content: themesXml,
  },
  {
    path: '.github/workflows/build-apk.yml',
    name: '.github/workflows/build-apk.yml',
    category: 'Gradle & Config',
    language: 'yaml',
    description: 'GitHub Actions CI workflow that compiles app-debug.apk on push.',
    content: buildApkWorkflow,
  },
  {
    path: 'README.md',
    name: 'README.md',
    category: 'Gradle & Config',
    language: 'markdown',
    description: 'Build instructions for Android Studio and CI APK generation.',
    content: readmeMd,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/model/TriggerAction.kt',
    name: 'TriggerAction.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'ActionType enum and TriggerAction payload model for Volume, DND, App Launch, and Brightness.',
    content: triggerActionKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/local/TriggerRuleEntity.kt',
    name: 'TriggerRuleEntity.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'Room @Entity storing trigger package, app name, actions list, enabled flag, and timestamps.',
    content: triggerRuleEntityKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/local/ActionConverters.kt',
    name: 'ActionConverters.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'Room @TypeConverter serializing List<TriggerAction> via org.json.',
    content: actionConvertersKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/local/TriggerRuleDao.kt',
    name: 'TriggerRuleDao.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'Room DAO exposing Flow<List<TriggerRuleEntity>> and fast package lookup.',
    content: triggerRuleDaoKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/local/TriggerDatabase.kt',
    name: 'TriggerDatabase.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'Thread-safe RoomDatabase singleton.',
    content: triggerDatabaseKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/repository/InstalledAppsRepository.kt',
    name: 'InstalledAppsRepository.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'PackageManager query for all launchable apps with real Drawable-to-ImageBitmap icons.',
    content: installedAppsRepositoryKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/data/repository/TriggerRepository.kt',
    name: 'TriggerRepository.kt',
    category: 'Data & Room',
    language: 'kotlin',
    description: 'Repository layer abstracting TriggerRuleDao.',
    content: triggerRepositoryKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/service/AppTriggerService.kt',
    name: 'AppTriggerService.kt',
    category: 'Services & Utils',
    language: 'kotlin',
    description: 'AccessibilityService listening to TYPE_WINDOW_STATE_CHANGED with session deduplication.',
    content: appTriggerServiceKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/service/ActionExecutor.kt',
    name: 'ActionExecutor.kt',
    category: 'Services & Utils',
    language: 'kotlin',
    description: 'Executes AudioManager volume, NotificationManager DND, Intent app launch, and System brightness.',
    content: actionExecutorKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/util/PermissionHelper.kt',
    name: 'PermissionHelper.kt',
    category: 'Services & Utils',
    language: 'kotlin',
    description: 'Checks Accessibility, Notification Policy, and WRITE_SETTINGS permissions and opens Settings.',
    content: permissionHelperKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/TriggerApplication.kt',
    name: 'TriggerApplication.kt',
    category: 'Services & Utils',
    language: 'kotlin',
    description: 'Application class initializing Room Database and Repositories.',
    content: triggerApplicationKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/viewmodel/TriggerViewModel.kt',
    name: 'TriggerViewModel.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'AndroidViewModel managing StateFlows for rules, installed apps, permissions, and editor state.',
    content: triggerViewModelKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/screens/HomeScreen.kt',
    name: 'HomeScreen.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'Screen 1: Master Accessibility status card, permission banner, rule cards, and gradient FAB.',
    content: homeScreenKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/screens/CreateEditTriggerScreen.kt',
    name: 'CreateEditTriggerScreen.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'Screen 2: IF app card, multi-action THEN builder, and Cancel / Save Trigger bar.',
    content: createEditTriggerScreenKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/components/AppPickerBottomSheet.kt',
    name: 'AppPickerBottomSheet.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'Searchable Material 3 ModalBottomSheet showing all launchable installed apps.',
    content: appPickerBottomSheetKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/components/PermissionOnboardingBanner.kt',
    name: 'PermissionOnboardingBanner.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'Onboarding banner and checklist dialog for Accessibility, DND, and Write Settings.',
    content: permissionOnboardingBannerKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/theme/Color.kt',
    name: 'Color.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'TriggerApp dark palette (#1E1F29, #28293D, #A855F7, #06B6D4).',
    content: colorKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/ui/theme/Theme.kt',
    name: 'Theme.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'Material 3 darkColorScheme setup.',
    content: themeKt,
  },
  {
    path: 'app/src/main/java/com/triggerapp/automation/MainActivity.kt',
    name: 'MainActivity.kt',
    category: 'Compose UI',
    language: 'kotlin',
    description: 'Compose Navigation host with ON_RESUME permission refresh observer.',
    content: mainActivityKt,
  },
];

export async function downloadAndroidProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('TriggerApp');
  if (!root) return;

  for (const file of ANDROID_PROJECT_FILES) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'TriggerApp-Android-Project.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
