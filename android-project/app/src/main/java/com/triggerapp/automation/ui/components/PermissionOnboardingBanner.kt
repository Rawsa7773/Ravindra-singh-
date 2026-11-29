package com.triggerapp.automation.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccessibilityNew
import androidx.compose.material.icons.rounded.BrightnessMedium
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.DoNotDisturbOn
import androidx.compose.material.icons.rounded.WarningAmber
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.triggerapp.automation.ui.theme.TriggerBorder
import com.triggerapp.automation.ui.theme.TriggerCardElevated
import com.triggerapp.automation.ui.theme.TriggerCardSurface
import com.triggerapp.automation.ui.theme.TriggerCyan
import com.triggerapp.automation.ui.theme.TriggerPurple
import com.triggerapp.automation.ui.theme.TriggerSuccess
import com.triggerapp.automation.ui.theme.TriggerTextPrimary
import com.triggerapp.automation.ui.theme.TriggerTextSecondary
import com.triggerapp.automation.ui.theme.TriggerWarning
import com.triggerapp.automation.util.PermissionStatus

@Composable
fun PermissionOnboardingBanner(
    status: PermissionStatus,
    onOpenChecklistDialog: () -> Unit
) {
    if (status.allCoreGranted) return

    val missingLabels = buildList {
        if (!status.isAccessibilityEnabled) add("Accessibility Service")
        if (!status.isDndPolicyGranted) add("Do Not Disturb Access")
        if (!status.isWriteSettingsGranted) add("Modify System Settings")
    }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onOpenChecklistDialog),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = TriggerCardSurface),
        border = BorderStroke(1.dp, TriggerWarning.copy(alpha = 0.55f))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Rounded.WarningAmber,
                contentDescription = "Permissions required",
                tint = TriggerWarning,
                modifier = Modifier.size(26.dp)
            )
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Permissions Needed (${missingLabels.size})",
                    color = TriggerTextPrimary,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "Tap to grant: ${missingLabels.joinToString(" · ")}",
                    color = TriggerTextSecondary,
                    fontSize = 12.sp
                )
            }
            Icon(
                imageVector = Icons.Rounded.ChevronRight,
                contentDescription = null,
                tint = TriggerTextSecondary
            )
        }
    }
}

@Composable
fun PermissionOnboardingDialog(
    status: PermissionStatus,
    onGrantAccessibility: () -> Unit,
    onGrantDnd: () -> Unit,
    onGrantWriteSettings: () -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = TriggerCardSurface,
        titleContentColor = TriggerTextPrimary,
        textContentColor = TriggerTextSecondary,
        title = {
            Text(
                text = "System Permissions Setup",
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "TriggerApp uses Android system capabilities to detect foreground apps and automate device settings.",
                    fontSize = 13.sp,
                    color = TriggerTextSecondary
                )
                PermissionItemRow(
                    icon = Icons.Rounded.AccessibilityNew,
                    title = "Accessibility Service",
                    description = "Required to detect when trigger apps open.",
                    isGranted = status.isAccessibilityEnabled,
                    onClick = onGrantAccessibility
                )
                PermissionItemRow(
                    icon = Icons.Rounded.DoNotDisturbOn,
                    title = "Do Not Disturb Access",
                    description = "Required to turn DND on or off automatically.",
                    isGranted = status.isDndPolicyGranted,
                    onClick = onGrantDnd
                )
                PermissionItemRow(
                    icon = Icons.Rounded.BrightnessMedium,
                    title = "Modify System Settings",
                    description = "Required to adjust screen brightness levels.",
                    isGranted = status.isWriteSettingsGranted,
                    onClick = onGrantWriteSettings
                )
            }
        },
        confirmButton = {
            Button(
                onClick = onDismiss,
                colors = ButtonDefaults.buttonColors(containerColor = TriggerPurple)
            ) {
                Text("Done")
            }
        },
        dismissButton = {
            if (!status.isAccessibilityEnabled) {
                TextButton(onClick = onGrantAccessibility) {
                    Text("Open Accessibility", color = TriggerCyan)
                }
            }
        }
    )
}

@Composable
private fun PermissionItemRow(
    icon: ImageVector,
    title: String,
    description: String,
    isGranted: Boolean,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(TriggerCardElevated)
            .clickable(enabled = !isGranted, onClick = onClick)
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = if (isGranted) TriggerSuccess else TriggerCyan,
            modifier = Modifier.size(22.dp)
        )
        Spacer(modifier = Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                color = TriggerTextPrimary,
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium
            )
            Text(
                text = description,
                color = TriggerTextSecondary,
                fontSize = 11.sp
            )
        }
        if (isGranted) {
            Icon(
                imageVector = Icons.Rounded.CheckCircle,
                contentDescription = "Granted",
                tint = TriggerSuccess,
                modifier = Modifier.size(20.dp)
            )
        } else {
            Text(
                text = "Grant",
                color = TriggerPurple,
                fontSize = 12.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}
