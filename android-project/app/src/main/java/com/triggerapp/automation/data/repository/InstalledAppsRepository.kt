package com.triggerapp.automation.data.repository

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

data class InstalledAppInfo(
    val appName: String,
    val packageName: String,
    val icon: ImageBitmap?
)

class InstalledAppsRepository(private val context: Context) {

    private val packageManager: PackageManager = context.packageManager

    suspend fun getLaunchableApps(): List<InstalledAppInfo> = withContext(Dispatchers.IO) {
        val launcherIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }

        val resolveInfos = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            packageManager.queryIntentActivities(
                launcherIntent,
                PackageManager.ResolveInfoFlags.of(PackageManager.MATCH_ALL.toLong())
            )
        } else {
            @Suppress("DEPRECATION")
            packageManager.queryIntentActivities(launcherIntent, PackageManager.MATCH_ALL)
        }

        val seenPackages = HashSet<String>()
        resolveInfos.mapNotNull { info ->
            val pkg = info.activityInfo?.packageName ?: return@mapNotNull null
            if (pkg == context.packageName || !seenPackages.add(pkg)) {
                return@mapNotNull null
            }

            val label = info.loadLabel(packageManager)?.toString()?.trim()
                ?.takeIf { it.isNotEmpty() } ?: pkg
            val drawable = runCatching { info.loadIcon(packageManager) }.getOrNull()
            val iconBitmap = drawable?.toImageBitmap()

            InstalledAppInfo(
                appName = label,
                packageName = pkg,
                icon = iconBitmap
            )
        }.sortedBy { it.appName.lowercase() }
    }

    fun getAppIcon(packageName: String): ImageBitmap? {
        return runCatching {
            packageManager.getApplicationIcon(packageName).toImageBitmap()
        }.getOrNull()
    }

    private fun Drawable.toImageBitmap(sizePx: Int = 96): ImageBitmap {
        if (this is BitmapDrawable && bitmap != null) {
            return bitmap.asImageBitmap()
        }
        val width = intrinsicWidth.takeIf { it > 0 } ?: sizePx
        val height = intrinsicHeight.takeIf { it > 0 } ?: sizePx
        val bitmap = Bitmap.createBitmap(
            width.coerceAtMost(sizePx * 2),
            height.coerceAtMost(sizePx * 2),
            Bitmap.Config.ARGB_8888
        )
        val canvas = Canvas(bitmap)
        setBounds(0, 0, canvas.width, canvas.height)
        draw(canvas)
        return bitmap.asImageBitmap()
    }
}
