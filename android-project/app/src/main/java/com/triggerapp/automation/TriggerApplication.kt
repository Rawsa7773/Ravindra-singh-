package com.triggerapp.automation

import android.app.Application
import com.triggerapp.automation.data.local.TriggerDatabase
import com.triggerapp.automation.data.repository.InstalledAppsRepository
import com.triggerapp.automation.data.repository.TriggerRepository

class TriggerApplication : Application() {

    val database: TriggerDatabase by lazy {
        TriggerDatabase.getInstance(this)
    }

    val triggerRepository: TriggerRepository by lazy {
        TriggerRepository(database.triggerRuleDao())
    }

    val installedAppsRepository: InstalledAppsRepository by lazy {
        InstalledAppsRepository(this)
    }
}
