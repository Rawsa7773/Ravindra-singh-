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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.BrightnessHigh
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DoNotDisturbOn
import androidx.compose.material.icons.rounded.Launch
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.triggerapp.automation.data.model.ActionType
import com.triggerapp.automation.data.model.TriggerAction
import com.triggerapp.automation.data.repository.InstalledAppInfo
import com.triggerapp.automation.ui.components.AppIconBadge
import com.triggerapp.automation.ui.components.AppPickerBottomSheet
import com.triggerapp.automation.ui.theme.TriggerAccentGradient
import com.triggerapp.automation.ui.theme.TriggerBackground
import com.triggerapp.automation.ui.theme.TriggerBorder
import com.triggerapp.automation.ui.theme.TriggerCardElevated
import com.triggerapp.automation.ui.theme.TriggerCardSurface
import com.triggerapp.automation.ui.theme.TriggerCyan
import com.triggerapp.automation.ui.theme.TriggerPurple
import com.triggerapp.automation.ui.theme.TriggerTextPrimary
import com.triggerapp.automation.ui.theme.TriggerTextSecondary
import com.triggerapp.automation.ui.viewmodel.RuleEditorState
import kotlin.math.roundToInt

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateEditTriggerScreen(
    editorState: RuleEditorState,
    installedApps: List<InstalledAppInfo>,
    isLoadingApps: Boolean,
    onSelectTriggerApp: (InstalledAppInfo) -> Unit,
    onAddAction: (ActionType) -> Unit,
    onUpdateAction: (TriggerAction) -> Unit,
    onRemoveAction: (String) -> Unit,
    onCancel: () -> Unit,
    onSave: () -> Unit
) {
    var showTriggerAppSheet by remember { mutableStateOf(false) }
    var pickingChainAppForActionId by remember { mutableStateOf<String?>(null) }
    var showAddActionMenu by remember { mutableStateOf(false) }

    Scaffold(
        containerColor = TriggerBackground,
        topBar = {
            TopAppBar(
                navigationIcon = {
                    IconButton(onClick = onCancel) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Back",
                            tint = TriggerTextPrimary
                        )
                    }
                },
                title = {
                    Text(
                        text = if (editorState.editingRuleId == null) "Create Trigger" else "Edit Trigger",
                        color = TriggerTextPrimary,
                        fontWeight = FontWeight.Bold,
                        fontSize = 19.sp
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = TriggerBackground)
            )
        },
        bottomBar = {
            Surface(
                color = TriggerBackground,
                tonalElevation = 0.dp
            ) {
                Column {
                    HorizontalDivider(color = TriggerBorder)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 14.dp),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        OutlinedButton(
                            onClick = onCancel,
                            modifier = Modifier
                                .weight(1f)
                                .height(50.dp),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, TriggerBorder),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = TriggerTextPrimary)
                        ) {
                            Text("Cancel", fontWeight = FontWeight.Medium)
                        }

                        Button(
                            onClick = onSave,
                            enabled = editorState.canSave,
                            modifier = Modifier
                                .weight(1.4f)
                                .height(50.dp),
                            shape = RoundedCornerShape(14.dp),
                            contentPadding = PaddingValues(0.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color.Transparent,
                                disabledContainerColor = TriggerCardElevated
                            )
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .background(
                                        if (editorState.canSave) TriggerAccentGradient
                                        else androidx.compose.ui.graphics.SolidColor(TriggerCardElevated)
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = if (editorState.isSaving) "Saving..." else "Save Trigger",
                                    color = if (editorState.canSave) Color.White else TriggerTextSecondary,
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 15.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 16.dp),
            contentPadding = PaddingValues(top = 8.dp, bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // IF Section
            item {
                IfTriggerCard(
                    selectedApp = editorState.selectedTriggerApp,
                    onClick = { showTriggerAppSheet = true }
                )
            }

            // THEN Header + Add Action Button
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = "THEN — Execute Actions",
                            color = TriggerCyan,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "Actions run in sequence when the app opens",
                            color = TriggerTextSecondary,
                            fontSize = 12.sp
                        )
                    }

                    Box {
                        Button(
                            onClick = { showAddActionMenu = true },
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = TriggerCardElevated)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Add,
                                contentDescription = "Add Action",
                                tint = TriggerCyan,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Add", color = TriggerTextPrimary, fontSize = 13.sp)
                        }

                        DropdownMenu(
                            expanded = showAddActionMenu,
                            onDismissRequest = { showAddActionMenu = false },
                            containerColor = TriggerCardElevated
                        ) {
                            DropdownMenuItem(
                                text = { Text("Media Volume Control", color = TriggerTextPrimary) },
                                leadingIcon = { Icon(Icons.Rounded.VolumeUp, null, tint = TriggerPurple) },
                                onClick = {
                                    onAddAction(ActionType.MEDIA_VOLUME)
                                    showAddActionMenu = false
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("Do Not Disturb Toggle", color = TriggerTextPrimary) },
                                leadingIcon = { Icon(Icons.Rounded.DoNotDisturbOn, null, tint = TriggerCyan) },
                                onClick = {
                                    onAddAction(ActionType.DND_TOGGLE)
                                    showAddActionMenu = false
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("Launch Another App", color = TriggerTextPrimary) },
                                leadingIcon = { Icon(Icons.Rounded.Launch, null, tint = TriggerPurple) },
                                onClick = {
                                    onAddAction(ActionType.LAUNCH_APP)
                                    showAddActionMenu = false
                                }
                            )
                            DropdownMenuItem(
                                text = { Text("Screen Brightness", color = TriggerTextPrimary) },
                                leadingIcon = { Icon(Icons.Rounded.BrightnessHigh, null, tint = TriggerCyan) },
                                onClick = {
                                    onAddAction(ActionType.SCREEN_BRIGHTNESS)
                                    showAddActionMenu = false
                                }
                            )
                        }
                    }
                }
            }

            // THEN Action Cards
            items(editorState.actions, key = { it.id }) { action ->
                ActionConfigCard(
                    action = action,
                    installedApps = installedApps,
                    onUpdate = onUpdateAction,
                    onPickTargetApp = { pickingChainAppForActionId = action.id },
                    onRemove = { onRemoveAction(action.id) }
                )
            }
        }
    }

    if (showTriggerAppSheet) {
        AppPickerBottomSheet(
            title = "Select Trigger App (IF)",
            apps = installedApps,
            isLoading = isLoadingApps,
            selectedPackageName = editorState.selectedTriggerApp?.packageName,
            onSelectApp = onSelectTriggerApp,
            onDismiss = { showTriggerAppSheet = false }
        )
    }

    val targetActionId = pickingChainAppForActionId
    if (targetActionId != null) {
        val currentAction = editorState.actions.find { it.id == targetActionId }
        AppPickerBottomSheet(
            title = "Select App to Launch (THEN)",
            apps = installedApps,
            isLoading = isLoadingApps,
            selectedPackageName = currentAction?.targetPackageName,
            onSelectApp = { pickedApp ->
                if (currentAction != null) {
                    onUpdateAction(
                        currentAction.copy(
                            targetPackageName = pickedApp.packageName,
                            targetAppName = pickedApp.appName
                        )
                    )
                }
            },
            onDismiss = { pickingChainAppForActionId = null }
        )
    }
}

@Composable
private fun IfTriggerCard(
    selectedApp: InstalledAppInfo?,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = TriggerCardSurface),
        border = BorderStroke(1.dp, TriggerPurple.copy(alpha = 0.5f))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = "IF — App Opens in Foreground",
                color = TriggerPurple,
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(modifier = Modifier.height(12.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(TriggerCardElevated)
                    .padding(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (selectedApp != null) {
                    AppIconBadge(
                        icon = selectedApp.icon,
                        contentDescription = selectedApp.appName,
                        size = 42.dp
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = selectedApp.appName,
                            color = TriggerTextPrimary,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = selectedApp.packageName,
                            color = TriggerTextSecondary,
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                } else {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Tap to choose an installed app",
                            color = TriggerTextPrimary,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Medium
                        )
                        Text(
                            text = "Searches all launchable apps on your device",
                            color = TriggerTextSecondary,
                            fontSize = 12.sp
                        )
                    }
                }
                Icon(
                    imageVector = Icons.Rounded.ChevronRight,
                    contentDescription = null,
                    tint = TriggerTextSecondary
                )
            }
        }
    }
}

@Composable
private fun ActionConfigCard(
    action: TriggerAction,
    installedApps: List<InstalledAppInfo>,
    onUpdate: (TriggerAction) -> Unit,
    onPickTargetApp: () -> Unit,
    onRemove: () -> Unit
) {
    val (title, icon) = when (action.type) {
        ActionType.MEDIA_VOLUME -> "Media Volume" to Icons.Rounded.VolumeUp
        ActionType.DND_TOGGLE -> "Do Not Disturb" to Icons.Rounded.DoNotDisturbOn
        ActionType.LAUNCH_APP -> "App Chaining" to Icons.Rounded.Launch
        ActionType.SCREEN_BRIGHTNESS -> "Screen Brightness" to Icons.Rounded.BrightnessHigh
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = TriggerCardSurface),
        border = BorderStroke(1.dp, TriggerBorder)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            ActionHeaderRow(
                title = title,
                icon = icon,
                onRemove = onRemove
            )
            Spacer(modifier = Modifier.height(10.dp))

            when (action.type) {
                ActionType.MEDIA_VOLUME -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("STREAM_MUSIC Level", color = TriggerTextSecondary, fontSize = 13.sp)
                        Text(
                            "${action.volumePercent}%",
                            color = TriggerCyan,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp
                        )
                    }
                    Slider(
                        value = action.volumePercent.toFloat(),
                        onValueChange = { value ->
                            onUpdate(action.copy(volumePercent = value.roundToInt()))
                        },
                        valueRange = 0f..100f,
                        colors = SliderDefaults.colors(
                            thumbColor = TriggerCyan,
                            activeTrackColor = TriggerPurple,
                            inactiveTrackColor = TriggerCardElevated
                        )
                    )
                }

                ActionType.DND_TOGGLE -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (action.enableDnd) "Enable Do Not Disturb" else "Disable Do Not Disturb",
                            color = TriggerTextPrimary,
                            fontSize = 14.sp
                        )
                        Switch(
                            checked = action.enableDnd,
                            onCheckedChange = { checked ->
                                onUpdate(action.copy(enableDnd = checked))
                            },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = Color.White,
                                checkedTrackColor = TriggerPurple,
                                uncheckedThumbColor = TriggerTextSecondary,
                                uncheckedTrackColor = TriggerCardElevated
                            )
                        )
                    }
                }

                ActionType.LAUNCH_APP -> {
                    val matchedIcon = remember(installedApps, action.targetPackageName) {
                        installedApps.find { it.packageName == action.targetPackageName }?.icon
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(TriggerCardElevated)
                            .clickable(onClick = onPickTargetApp)
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        AppIconBadge(
                            icon = matchedIcon,
                            contentDescription = action.targetAppName,
                            size = 36.dp
                        )
                        Spacer(modifier = Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = action.targetAppName.ifBlank { "Select secondary app" },
                                color = TriggerTextPrimary,
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Medium
                            )
                            Text(
                                text = action.targetPackageName.ifBlank { "Tap to browse installed apps" },
                                color = TriggerTextSecondary,
                                fontSize = 11.sp
                            )
                        }
                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = null,
                            tint = TriggerTextSecondary
                        )
                    }
                }

                ActionType.SCREEN_BRIGHTNESS -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Brightness Level", color = TriggerTextSecondary, fontSize = 13.sp)
                        Text(
                            "${action.brightnessPercent}%",
                            color = TriggerCyan,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 13.sp
                        )
                    }
                    Slider(
                        value = action.brightnessPercent.toFloat(),
                        onValueChange = { value ->
                            onUpdate(action.copy(brightnessPercent = value.roundToInt()))
                        },
                        valueRange = 5f..100f,
                        colors = SliderDefaults.colors(
                            thumbColor = TriggerCyan,
                            activeTrackColor = TriggerPurple,
                            inactiveTrackColor = TriggerCardElevated
                        )
                    )
                }
            }
        }
    }
}

@Composable
private fun ActionHeaderRow(
    title: String,
    icon: ImageVector,
    onRemove: () -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = TriggerPurple,
            modifier = Modifier.size(20.dp)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
            text = title,
            color = TriggerTextPrimary,
            fontSize = 15.sp,
            fontWeight = FontWeight.SemiBold,
            modifier = Modifier.weight(1f)
        )
        IconButton(
            onClick = onRemove,
            modifier = Modifier.size(32.dp)
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = "Remove action",
                tint = TriggerTextSecondary,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}
