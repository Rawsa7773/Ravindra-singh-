package com.triggerapp.automation.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val TriggerDarkColorScheme = darkColorScheme(
    primary = TriggerPurple,
    onPrimary = TriggerTextPrimary,
    secondary = TriggerCyan,
    onSecondary = TriggerTextPrimary,
    background = TriggerBackground,
    onBackground = TriggerTextPrimary,
    surface = TriggerCardSurface,
    onSurface = TriggerTextPrimary,
    surfaceVariant = TriggerCardElevated,
    onSurfaceVariant = TriggerTextSecondary,
    outline = TriggerBorder,
    error = TriggerDanger,
    onError = TriggerTextPrimary
)

@Composable
fun TriggerAppTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = TriggerDarkColorScheme,
        content = content
    )
}
