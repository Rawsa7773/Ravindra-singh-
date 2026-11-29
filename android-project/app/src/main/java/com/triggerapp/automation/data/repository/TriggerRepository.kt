package com.triggerapp.automation.data.repository

import com.triggerapp.automation.data.local.TriggerRuleDao
import com.triggerapp.automation.data.local.TriggerRuleEntity
import kotlinx.coroutines.flow.Flow

class TriggerRepository(private val dao: TriggerRuleDao) {

    fun observeAllRules(): Flow<List<TriggerRuleEntity>> = dao.observeAllRules()

    suspend fun getEnabledRulesForPackage(packageName: String): List<TriggerRuleEntity> =
        dao.getEnabledRulesForPackage(packageName)

    suspend fun getRuleById(ruleId: Long): TriggerRuleEntity? = dao.getRuleById(ruleId)

    suspend fun saveRule(rule: TriggerRuleEntity): Long = dao.upsertRule(rule)

    suspend fun setRuleEnabled(ruleId: Long, isEnabled: Boolean) =
        dao.updateRuleEnabled(ruleId, isEnabled)

    suspend fun markRuleTriggered(ruleId: Long) =
        dao.updateLastTriggered(ruleId, System.currentTimeMillis())

    suspend fun deleteRule(rule: TriggerRuleEntity) = dao.deleteRule(rule)
}
