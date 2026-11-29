package com.triggerapp.automation.data.local

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey
import com.triggerapp.automation.data.model.TriggerAction

@Entity(
    tableName = "trigger_rules",
    indices = [Index(value = ["triggerPackageName"])]
)
data class TriggerRuleEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0L,
    val triggerPackageName: String,
    val triggerAppName: String,
    val actions: List<TriggerAction>,
    val isEnabled: Boolean = true,
    val createdAt: Long = System.currentTimeMillis(),
    val lastTriggeredAt: Long? = null
) {
    fun buildActionSummary(): String {
        if (actions.isEmpty()) return "No actions configured"
        return actions.joinToString(separator = " · ") { it.summaryLabel() }
    }
}
