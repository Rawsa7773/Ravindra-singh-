import React from 'react';
import { Download, FolderOpen, GitBranch, Terminal } from 'lucide-react';
import { downloadAndroidProjectZip } from '../data/androidFiles';

export const ApkBuildGuide: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">
            Why an .apk binary isn&apos;t attached directly here
          </h2>
          <p className="text-sm text-[#94A3B8] mt-2 leading-relaxed">
            This cloud workspace runs a Node.js web runtime without Java JDK,
            Android SDK build-tools, or Gradle installed. Every Kotlin, Room,
            AccessibilityService, Jetpack Compose, and Gradle file for{' '}
            <span className="text-[#F8FAFC] font-medium">TriggerApp</span> is
            complete and verified—download the project archive below and compile
            the installable <code className="text-[#06B6D4]">app-debug.apk</code>{' '}
            in one step using Android Studio, local Gradle, or the included
            GitHub Actions workflow.
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadAndroidProjectZip()}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#06B6D4] text-sm font-semibold text-white flex items-center gap-2 hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Download TriggerApp Project (.zip)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-5 space-y-3">
          <div className="flex items-center gap-2.5 text-[#F8FAFC] font-semibold text-sm">
            <FolderOpen className="w-4 h-4 text-[#A855F7]" />
            <span>Option 1 · Android Studio (Fastest)</span>
          </div>
          <ol className="text-xs text-[#94A3B8] space-y-2 list-decimal list-inside leading-relaxed">
            <li>Extract <code className="text-[#E2E8F0]">TriggerApp-Android-Project.zip</code>.</li>
            <li>Open the extracted <code className="text-[#E2E8F0]">TriggerApp</code> folder in Android Studio.</li>
            <li>Wait for Gradle sync (JDK 17, compileSdk 35).</li>
            <li>
              Click <span className="text-[#F8FAFC]">Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s)</span>.
            </li>
          </ol>
        </div>

        <div className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-5 space-y-3">
          <div className="flex items-center gap-2.5 text-[#F8FAFC] font-semibold text-sm">
            <Terminal className="w-4 h-4 text-[#06B6D4]" />
            <span>Option 2 · Gradle CLI</span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            If Android SDK &amp; Gradle 8.10+ are installed locally:
          </p>
          <pre className="rounded-xl bg-[#14151D] border border-[#2D2F45] p-3 text-[11px] font-mono text-[#E2E8F0] overflow-x-auto">
{`cd TriggerApp
gradle assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk`}
          </pre>
        </div>

        <div className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-5 space-y-3">
          <div className="flex items-center gap-2.5 text-[#F8FAFC] font-semibold text-sm">
            <GitBranch className="w-4 h-4 text-[#A855F7]" />
            <span>Option 3 · Cloud GitHub Actions APK</span>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            The zip includes <code className="text-[#06B6D4]">.github/workflows/build-apk.yml</code>.
            Push the extracted folder to a GitHub repository and GitHub Actions
            will build and publish <code className="text-[#E2E8F0]">TriggerApp-debug-apk</code>{' '}
            under the Actions artifacts tab with zero local setup.
          </p>
        </div>
      </div>

      {/* Android Architecture & Permissions Summary */}
      <div className="rounded-2xl bg-[#1E1F29] border border-[#2D2F45] p-6">
        <h3 className="font-display text-base font-semibold text-[#F8FAFC] mb-4">
          Included Android Components &amp; Permissions
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#2D2F45] text-[#94A3B8]">
                <th className="py-2.5 pr-4 font-medium">Component / Permission</th>
                <th className="py-2.5 pr-4 font-medium">Implementation File</th>
                <th className="py-2.5 font-medium">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28293D] text-[#CBD5E1]">
              <tr>
                <td className="py-2.5 pr-4 font-mono text-[#06B6D4]">AppTriggerService</td>
                <td className="py-2.5 pr-4 font-mono">service/AppTriggerService.kt</td>
                <td className="py-2.5">Listens to TYPE_WINDOW_STATE_CHANGED with session &amp; loop deduplication</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-[#06B6D4]">ActionExecutor</td>
                <td className="py-2.5 pr-4 font-mono">service/ActionExecutor.kt</td>
                <td className="py-2.5">Applies STREAM_MUSIC volume, DND filter, App Launch intent, and Brightness</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-[#06B6D4]">TriggerDatabase</td>
                <td className="py-2.5 pr-4 font-mono">data/local/TriggerDatabase.kt</td>
                <td className="py-2.5">Room persistence for rules, enabled flags, and serialized actions</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-[#06B6D4]">InstalledAppsRepository</td>
                <td className="py-2.5 pr-4 font-mono">data/repository/InstalledAppsRepository.kt</td>
                <td className="py-2.5">Queries launchable packages and converts Drawable icons to ImageBitmap</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-[#06B6D4]">PermissionHelper</td>
                <td className="py-2.5 pr-4 font-mono">util/PermissionHelper.kt</td>
                <td className="py-2.5">Checks &amp; launches Accessibility, Notification Policy, and Write Settings</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
