package com.triggerapp.automation.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters

@Database(
    entities = [TriggerRuleEntity::class],
    version = 1,
    exportSchema = false
)
@TypeConverters(ActionConverters::class)
abstract class TriggerDatabase : RoomDatabase() {

    abstract fun triggerRuleDao(): TriggerRuleDao

    companion object {
        @Volatile
        private var INSTANCE: TriggerDatabase? = null

        fun getInstance(context: Context): TriggerDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    TriggerDatabase::class.java,
                    "trigger_app_database.db"
                )
                    .fallbackToDestructiveMigration()
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
