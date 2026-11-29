package com.triggerapp.automation.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.PowerSettingsNew
import androidx.compose.material.icons.rounded.Security
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.triggerapp.automation.data.local.TriggerRuleEntity
import com.triggerapp.automation.data.repository.InstalledAppInfo
import com.triggerapp.automation.ui.components.AppIconBadge
import com.triggerapp.automation.ui.components.PermissionOnboardingBanner
import com.triggerapp.automation.ui.components.PermissionOnboardingDialog
import com.triggerapp.automation.ui.theme.TriggerAccentGradient
import com.triggerapp.automation.ui.theme.TriggerBackground
import com.triggerapp.automation.ui.theme.TriggerBorder
import com.triggerapp.automation.ui.theme.TriggerCardElevated
import com.triggerapp.automation.ui.theme.TriggerCardSurface
import com.triggerapp.automation.ui.theme.TriggerCyan
import com.triggerapp.automation.ui.theme.TriggerDanger
import com.triggerapp.automation.ui.theme.TriggerPurple
import com.triggerapp.automation.ui.theme.TriggerSuccess
import com.triggerapp.automation.ui.theme.TriggerTextPrimary
import com.triggerapp.automation.ui.theme.TriggerTextSecondary
import com.triggerapp.automation.util.PermissionHelper
import com.triggerapp.automation.util.PermissionStatus

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    rules: List<TriggerRuleEntity>,
    installedApps: List<InstalledAppInfo>,
    permissionStatus: PermissionStatus,
    onToggleRule: (Long, Boolean) -> Unit,
    onDeleteRule: (TriggerRuleEntity) -> Unit,
    onEditRule: (Long) -> Unit,
    onCreateRule: () -> Unit
) {
    val context = LocalContext.current
    var showPermissionDialog by remember { mutableStateOf(false) }

    val appIconLookup = remember(installedApps) {
        installedApps.associateBy({ it.packageName }, { it.icon })
    }

    Scaffold(
        containerColor = TriggerBackground,
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(TriggerAccentGradient),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Bolt,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = "TriggerApp",
                            color = TriggerTextPrimary,
                            fontWeight = FontWeight.Bold,
                            fontSize = 20.sp
                        )
                    }
                },
                actions = {
                    IconButton(onClick = { showPermissionDialog = true }) {
                        Icon(
                            imageVector = Icons.Rounded.Security,
                            contentDescription = "Permissions",
                            tint = if (permissionStatus.allCoreGranted) TriggerSuccess else TriggerCyan
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = TriggerBackground
                )
            )
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = onCreateRule,
                containerColor = Color.Transparent,
                contentColor = Color.White,
                shape = CircleShape
            ) {
                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(CircleShape)
                        .background(TriggerAccentGradient),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Add,
                        contentDescription = "Create Trigger",
                        modifier = Modifier.size(28.dp)
                    )
                }
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 16.dp),
            contentPadding = PaddingValues(top = 8.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                MasterServiceStatusCard(
                    isAccessibilityEnabled = permissionStatus.isAccessibilityEnabled,
                    activeRuleCount = rules.count { it.isEnabled },
                    onOpenAccessibilitySettings = {
                        PermissionHelper.openAccessibilitySettings(context)
                    }
                )
            }

            if (!permissionStatus.allCoreGranted) {
                item {
                    PermissionOnboardingBanner(
                        status = permissionStatus,
                        onOpenChecklistDialog = { showPermissionDialog = true }
                    )
                }
            }

            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Active Triggers",
                        color = TriggerTextPrimary,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "${rules.size} rules",
                        color = TriggerTextSecondary,
                        fontSize = 13.sp
                    )
                }
            }

            if (rules.isEmpty()) {
                item {
                    EmptyRulesCard(onCreateRule = onCreateRule)
                }
            } else {
                items(rules, key = { it.id }) { rule ->
                    TriggerRuleCard(
                        rule = rule,
                        appIcon = appIconLookup[rule.triggerPackageName],
                        onToggle = { enabled -> onToggleRule(rule.id, enabled) },
                        onEdit = { onEditRule(rule.id) },
                        onDelete = { onDeleteRule(rule) }
                    )
                }
            }
        }
    }

    if (showPermissionDialog) {
        PermissionOnboardingDialog(
            status = permissionStatus,
            onGrantAccessibility = { PermissionHelper.openAccessibilitySettings(context) },
            onGrantDnd = { PermissionHelper.openDndPolicySettings(context) },
            onGrantWriteSettings = { PermissionHelper.openWriteSettings(context) },
            onDismiss = { showPermissionDialog = false }
        )
    }
}

@Composable
private fun MasterServiceStatusCard(
    isAccessibilityEnabled: Boolean,
    activeRuleCount: Int,
    onOpenAccessibilitySettings: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onOpenAccessibilitySettings),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = TriggerCardSurface),
        border = BorderStroke(
            width = 1.dp,
            color = if (isAccessibilityEnabled) TriggerCyan.copy(alpha = 0.5f) else TriggerBorder
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(18.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(
                        if (isAccessibilityEnabled) TriggerAccentGradient
                        else androidx.compose.ui.graphics.SolidColor(TriggerCardElevated)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Rounded.PowerSettingsNew,
                    contentDescription = null,
                    tint = if (isAccessibilityEnabled) Color.White else TriggerTextSecondary,
                    modifier = Modifier.size(26.dp)
                )
            }
            Spacer(modifier = Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = if (isAccessibilityEnabled) "Accessibility Service: ON" else "Accessibility Service: OFF",
                    color = TriggerTextPrimary,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold
                )
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = if (isAccessibilityEnabled) {
                        "Monitoring foreground apps · $activeRuleCount active rule(s)"
                    } else {
                        "Tap to enable TriggerApp in Android Accessibility Settings"
                    },
                    color = if (isAccessibilityEnabled) TriggerCyan else TriggerTextSecondary,
                    fontSize = 12.sp
                )
            }
        }
    }
}

@Composable
private fun TriggerRuleCard(
    rule: TriggerRuleEntity,
    appIcon: androidx.compose.ui.graphics.ImageBitmap?,
    onToggle: (Boolean) -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onEdit),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = TriggerCardSurface),
        border = BorderStroke(1.dp, TriggerBorder)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            AppIconBadge(
                icon = appIcon,
                contentDescription = rule.triggerAppName,
                size = 46.dp
            )
            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = rule.triggerAppName,
                        color = TriggerTextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        tint = TriggerPurple,
                        modifier = Modifier.size(15.dp)
                    )
                }
                Spacer(modifier = Modifier.height(3.dp))
                Text(
                    text = rule.buildActionSummary(),
                    color = TriggerCyan,
                    fontSize = 13.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }

            IconButton(onClick = onDelete) {
                Icon(
                    imageVector = Icons.Rounded.DeleteOutline,
                    contentDescription = "Delete rule",
                    tint = TriggerDanger.copy(alpha = 0.85f)
                )
            }

            Switch(
                checked = rule.isEnabled,
                onCheckedChange = onToggle,
                colors = SwitchDefaults.colors(
                    checkedThumbColor = Color.White,
                    checkedTrackColor = TriggerPurple,
                    uncheckedThumbColor = TriggerTextSecondary,
                    uncheckedTrackColor = TriggerCardElevated
                )
            )
        }
    }
}

@Composable
private fun EmptyRulesCard(onCreateRule: () -> Unit) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onCreateRule),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = TriggerCardSurface),
        border = BorderStroke(1.dp, TriggerBorder)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(28.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "No trigger rules yet",
                color = TriggerTextPrimary,
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Tap + to pick an app and automate volume, DND, brightness, or app chaining.",
                color = TriggerTextSecondary,
                fontSize = 13.sp
            )
        }
    }
}
