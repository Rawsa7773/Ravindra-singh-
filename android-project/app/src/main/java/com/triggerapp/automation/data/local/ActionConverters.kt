package com.triggerapp.automation.data.local

import androidx.room.TypeConverter
import com.triggerapp.automation.data.model.ActionType
import com.triggerapp.automation.data.model.TriggerAction
import org.json.JSONArray
import org.json.JSONObject

class ActionConverters {

    @TypeConverter
    fun fromActionList(actions: List<TriggerAction>): String {
        val array = JSONArray()
        actions.forEach { action ->
            val obj = JSONObject().apply {
                put("id", action.id)
                put("type", action.type.name)
                put("volumePercent", action.volumePercent)
                put("enableDnd", action.enableDnd)
                put("targetPackageName", action.targetPackageName)
                put("targetAppName", action.targetAppName)
                put("brightnessPercent", action.brightnessPercent)
            }
            array.put(obj)
        }
        return array.toString()
    }

    @TypeConverter
    fun toActionList(rawJson: String): List<TriggerAction> {
        if (rawJson.isBlank()) return emptyList()
        return try {
            val array = JSONArray(rawJson)
            buildList(array.length()) {
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    val typeName = obj.optString("type", ActionType.MEDIA_VOLUME.name)
                    val actionType = runCatching { ActionType.valueOf(typeName) }
                        .getOrDefault(ActionType.MEDIA_VOLUME)

                    add(
                        TriggerAction(
                            id = obj.optString("id", java.util.UUID.randomUUID().toString()),
                            type = actionType,
                            volumePercent = obj.optInt("volumePercent", 50).coerceIn(0, 100),
                            enableDnd = obj.optBoolean("enableDnd", true),
                            targetPackageName = obj.optString("targetPackageName", ""),
                            targetAppName = obj.optString("targetAppName", ""),
                            brightnessPercent = obj.optInt("brightnessPercent", 70).coerceIn(0, 100)
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }
}
