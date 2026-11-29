package com.triggerapp.automation.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.triggerapp.automation.TriggerApplication
import com.triggerapp.automation.data.local.TriggerRuleEntity
import com.triggerapp.automation.data.model.ActionType
import com.triggerapp.automation.data.model.TriggerAction
import com.triggerapp.automation.data.repository.InstalledAppInfo
import com.triggerapp.automation.service.AppTriggerService
import com.triggerapp.automation.util.PermissionHelper
import com.triggerapp.automation.util.PermissionStatus
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class RuleEditorState(
    val editingRuleId: Long? = null,
    val selectedTriggerApp: InstalledAppInfo? = null,
    val actions: List<TriggerAction> = listOf(
        TriggerAction(type = ActionType.MEDIA_VOLUME, volumePercent = 60)
    ),
    val isEnabled: Boolean = true,
    val isSaving: Boolean = false
) {
    val canSave: Boolean
        get() = selectedTriggerApp != null && actions.isNotEmpty() && !isSaving
}

class TriggerViewModel(application: Application) : AndroidViewModel(application) {

    private val triggerApp = application as TriggerApplication
    private val triggerRepository = triggerApp.triggerRepository
    private val installedAppsRepository = triggerApp.installedAppsRepository

    val rules: StateFlow<List<TriggerRuleEntity>> = triggerRepository.observeAllRules()
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubscribed(5_000),
            initialValue = emptyList()
        )

    private val _installedApps = MutableStateFlow<List<InstalledAppInfo>>(emptyList())
    val installedApps: StateFlow<List<InstalledAppInfo>> = _installedApps.asStateFlow()

    private val _isLoadingApps = MutableStateFlow(true)
    val isLoadingApps: StateFlow<Boolean> = _isLoadingApps.asStateFlow()

    private val _permissionStatus = MutableStateFlow(PermissionHelper.getPermissionStatus(application))
    val permissionStatus: StateFlow<PermissionStatus> = combine(
        _permissionStatus,
        AppTriggerService.isServiceRunning
    ) { status, running ->
        status.copy(isAccessibilityEnabled = status.isAccessibilityEnabled || running)
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = PermissionHelper.getPermissionStatus(application)
    )

    private val _editorState = MutableStateFlow(RuleEditorState())
    val editorState: StateFlow<RuleEditorState> = _editorState.asStateFlow()

    init {
        loadInstalledApps()
    }

    fun refreshPermissions() {
        _permissionStatus.value = PermissionHelper.getPermissionStatus(getApplication())
    }

    fun loadInstalledApps() {
        viewModelScope.launch {
            _isLoadingApps.value = true
            _installedApps.value = installedAppsRepository.getLaunchableApps()
            _isLoadingApps.value = false
        }
    }

    fun toggleRuleEnabled(ruleId: Long, isEnabled: Boolean) {
        viewModelScope.launch {
            triggerRepository.setRuleEnabled(ruleId, isEnabled)
        }
    }

    fun deleteRule(rule: TriggerRuleEntity) {
        viewModelScope.launch {
            triggerRepository.deleteRule(rule)
        }
    }

    fun startCreateRule() {
        _editorState.value = RuleEditorState()
    }

    fun startEditRule(ruleId: Long) {
        viewModelScope.launch {
            val existing = triggerRepository.getRuleById(ruleId) ?: return@launch
            val matchedApp = _installedApps.value.find { it.packageName == existing.triggerPackageName }
                ?: InstalledAppInfo(
                    appName = existing.triggerAppName,
                    packageName = existing.triggerPackageName,
                    icon = installedAppsRepository.getAppIcon(existing.triggerPackageName)
                )
            _editorState.value = RuleEditorState(
                editingRuleId = existing.id,
                selectedTriggerApp = matchedApp,
                actions = existing.actions,
                isEnabled = existing.isEnabled
            )
        }
    }

    fun selectTriggerApp(app: InstalledAppInfo) {
        _editorState.update { it.copy(selectedTriggerApp = app) }
    }

    fun addAction(type: ActionType) {
        val defaultAction = when (type) {
            ActionType.MEDIA_VOLUME -> TriggerAction(type = ActionType.MEDIA_VOLUME, volumePercent = 50)
            ActionType.DND_TOGGLE -> TriggerAction(type = ActionType.DND_TOGGLE, enableDnd = true)
            ActionType.LAUNCH_APP -> TriggerAction(type = ActionType.LAUNCH_APP)
            ActionType.SCREEN_BRIGHTNESS -> TriggerAction(type = ActionType.SCREEN_BRIGHTNESS, brightnessPercent = 75)
        }
        _editorState.update { state ->
            state.copy(actions = state.actions + defaultAction)
        }
    }

    fun updateAction(updated: TriggerAction) {
        _editorState.update { state ->
            state.copy(
                actions = state.actions.map { if (it.id == updated.id) updated else it }
            )
        }
    }

    fun removeAction(actionId: String) {
        _editorState.update { state ->
            state.copy(actions = state.actions.filterNot { it.id == actionId })
        }
    }

    fun saveEditorRule(onSaved: () -> Unit) {
        val current = _editorState.value
        val triggerAppInfo = current.selectedTriggerApp ?: return
        if (current.actions.isEmpty()) return

        viewModelScope.launch {
            _editorState.update { it.copy(isSaving = true) }
            val entity = TriggerRuleEntity(
                id = current.editingRuleId ?: 0L,
                triggerPackageName = triggerAppInfo.packageName,
                triggerAppName = triggerAppInfo.appName,
                actions = current.actions,
                isEnabled = current.isEnabled
            )
            triggerRepository.saveRule(entity)
            _editorState.update { it.copy(isSaving = false) }
            onSaved()
        }
    }
}
