package com.triggerapp.automation.service

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.provider.Settings
import android.util.Log
import com.triggerapp.automation.data.model.ActionType
import com.triggerapp.automation.data.model.TriggerAction
import com.triggerapp.automation.util.PermissionHelper
import kotlin.math.roundToInt

class ActionExecutor(private val context: Context) {

    companion object {
        private const val TAG = "ActionExecutor"
    }

    fun executeActions(
        actions: List<TriggerAction>,
        onAppChained: (String) -> Unit = {}
    ) {
        actions.forEach { action ->
            runCatching {
                when (action.type) {
                    ActionType.MEDIA_VOLUME -> applyMediaVolume(action.volumePercent)
                    ActionType.DND_TOGGLE -> applyDoNotDisturb(action.enableDnd)
                    ActionType.LAUNCH_APP -> {
                        if (launchTargetApp(action.targetPackageName)) {
                            onAppChained(action.targetPackageName)
                        }
                    }
                    ActionType.SCREEN_BRIGHTNESS -> applyScreenBrightness(action.brightnessPercent)
                }
            }.onFailure { err ->
                Log.e(TAG, "Failed executing action ${action.type}: ${err.message}", err)
            }
        }
    }

    private fun applyMediaVolume(percent: Int) {
        val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return
        val maxVolume = audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
        val clampedPercent = percent.coerceIn(0, 100)
        val targetIndex = ((clampedPercent / 100f) * maxVolume).roundToInt().coerceIn(0, maxVolume)
        audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, targetIndex, 0)
    }

    private fun applyDoNotDisturb(enableDnd: Boolean) {
        if (!PermissionHelper.isDndAccessGranted(context)) {
            Log.w(TAG, "DND toggle skipped: ACCESS_NOTIFICATION_POLICY permission not granted")
            return
        }
        val notificationManager =
            context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
        val filter = if (enableDnd) {
            NotificationManager.INTERRUPTION_FILTER_PRIORITY
        } else {
            NotificationManager.INTERRUPTION_FILTER_ALL
        }
        notificationManager.setInterruptionFilter(filter)
    }

    private fun launchTargetApp(packageName: String): Boolean {
        if (packageName.isBlank()) return false
        val launchIntent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT)
        context.startActivity(launchIntent)
        return true
    }

    private fun applyScreenBrightness(percent: Int) {
        if (!PermissionHelper.isWriteSettingsGranted(context)) {
            Log.w(TAG, "Screen brightness skipped: WRITE_SETTINGS permission not granted")
            return
        }
        val resolver = context.contentResolver
        // Switch brightness mode to manual so explicit brightness level takes effect
        Settings.System.putInt(
            resolver,
            Settings.System.SCREEN_BRIGHTNESS_MODE,
            Settings.System.SCREEN_BRIGHTNESS_MODE_MANUAL
        )
        val clampedPercent = percent.coerceIn(1, 100)
        val brightnessValue = ((clampedPercent / 100f) * 255f).roundToInt().coerceIn(2, 255)
        Settings.System.putInt(
            resolver,
            Settings.System.SCREEN_BRIGHTNESS,
            brightnessValue
        )
    }
}
