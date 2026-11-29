package com.triggerapp.automation.data.local

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface TriggerRuleDao {

    @Query("SELECT * FROM trigger_rules ORDER BY createdAt DESC")
    fun observeAllRules(): Flow<List<TriggerRuleEntity>>

    @Query("SELECT * FROM trigger_rules WHERE triggerPackageName = :packageName AND isEnabled = 1")
    suspend fun getEnabledRulesForPackage(packageName: String): List<TriggerRuleEntity>

    @Query("SELECT * FROM trigger_rules WHERE id = :ruleId LIMIT 1")
    suspend fun getRuleById(ruleId: Long): TriggerRuleEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRule(rule: TriggerRuleEntity): Long

    @Query("UPDATE trigger_rules SET isEnabled = :isEnabled WHERE id = :ruleId")
    suspend fun updateRuleEnabled(ruleId: Long, isEnabled: Boolean)

    @Query("UPDATE trigger_rules SET lastTriggeredAt = :timestamp WHERE id = :ruleId")
    suspend fun updateLastTriggered(ruleId: Long, timestamp: Long)

    @Delete
    suspend fun deleteRule(rule: TriggerRuleEntity)
}
