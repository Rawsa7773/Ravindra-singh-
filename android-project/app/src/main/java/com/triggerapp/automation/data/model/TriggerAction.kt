package com.triggerapp.automation.data.model

import java.util.UUID

enum class ActionType {
    MEDIA_VOLUME,
    DND_TOGGLE,
    LAUNCH_APP,
    SCREEN_BRIGHTNESS
}

data class TriggerAction(
    val id: String = UUID.randomUUID().toString(),
    val type: ActionType,
    val volumePercent: Int = 50,
    val enableDnd: Boolean = true,
    val targetPackageName: String = "",
    val targetAppName: String = "",
    val brightnessPercent: Int = 70
) {
    fun summaryLabel(): String = when (type) {
        ActionType.MEDIA_VOLUME -> "Volume $volumePercent%"
        ActionType.DND_TOGGLE -> if (enableDnd) "DND On" else "DND Off"
        ActionType.LAUNCH_APP -> if (targetAppName.isNotBlank()) "Launch $targetAppName" else "Launch App"
        ActionType.SCREEN_BRIGHTNESS -> "Brightness $brightnessPercent%"
    }
}
