package com.triggerapp.automation.service

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import android.view.inputmethod.InputMethodManager
import com.triggerapp.automation.TriggerApplication
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class AppTriggerService : AccessibilityService() {

    companion object {
        private val _isServiceRunning = MutableStateFlow(false)
        val isServiceRunning: StateFlow<Boolean> = _isServiceRunning.asStateFlow()

        private val IGNORED_PACKAGES = setOf(
            "com.android.systemui",
            "android"
        )
    }

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private lateinit var actionExecutor: ActionExecutor

    private var lastForegroundPackage: String? = null
    private var lastChainedPackage: String? = null
    private var lastChainedTimestampMs: Long = 0L

    override fun onServiceConnected() {
        super.onServiceConnected()
        actionExecutor = ActionExecutor(applicationContext)
        _isServiceRunning.value = true
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event == null || event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            return
        }

        val packageName = event.packageName?.toString()?.takeIf { it.isNotBlank() } ?: return

        // Skip transient system overlays, IME keyboards, and TriggerApp itself
        if (packageName == applicationContext.packageName ||
            packageName in IGNORED_PACKAGES ||
            isInputMethodPackage(packageName)
        ) {
            return
        }

        // Prevent repeated triggers during the same active app foreground session
        if (packageName == lastForegroundPackage) {
            return
        }

        // Prevent rapid A -> B -> A ping-pong loop when app chaining triggers another app
        val now = System.currentTimeMillis()
        if (packageName == lastChainedPackage && (now - lastChainedTimestampMs) < 3_000L) {
            lastForegroundPackage = packageName
            return
        }

        lastForegroundPackage = packageName

        val app = application as? TriggerApplication ?: return
        serviceScope.launch {
            val rules = app.triggerRepository.getEnabledRulesForPackage(packageName)
            if (rules.isEmpty()) return@launch

            rules.forEach { rule ->
                actionExecutor.executeActions(rule.actions) { chainedPkg ->
                    lastChainedPackage = packageName
                    lastChainedTimestampMs = System.currentTimeMillis()
                    lastForegroundPackage = chainedPkg
                }
                app.triggerRepository.markRuleTriggered(rule.id)
            }
        }
    }

    private fun isInputMethodPackage(packageName: String): Boolean {
        val imm = getSystemService(INPUT_METHOD_SERVICE) as? InputMethodManager ?: return false
        return imm.enabledInputMethodList.any { it.packageName == packageName }
    }

    override fun onInterrupt() {
        // No continuous feedback stream to interrupt
    }

    override fun onUnbind(intent: Intent?): Boolean {
        _isServiceRunning.value = false
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        _isServiceRunning.value = false
        serviceScope.cancel()
        super.onDestroy()
    }
}
