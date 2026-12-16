package com.example.gigacalori.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.widget.RemoteViews
import com.example.gigacalori.MainActivity
import com.example.gigacalori.QuickLogActivity
import com.example.gigacalori.R
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class GlassmorphicHudWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        fun triggerWidgetUpdate(context: Context) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val ids = appWidgetManager.getAppWidgetIds(
                ComponentName(context, GlassmorphicHudWidgetProvider::class.java)
            )
            for (id in ids) {
                updateAppWidget(context, appWidgetManager, id)
            }
        }

        // 6-Frame Pre-Rendered Mechanical Spring Animation (Overshoot Curve)
        fun triggerScaleBounceAnimation(
            context: Context,
            oldKcal: Int,
            newKcal: Int,
            target: Int
        ) {
            val delta = newKcal - oldKcal
            if (delta == 0) {
                triggerWidgetUpdate(context)
                return
            }

            val appWidgetManager = AppWidgetManager.getInstance(context)
            val ids = appWidgetManager.getAppWidgetIds(
                ComponentName(context, GlassmorphicHudWidgetProvider::class.java)
            )

            if (ids.isEmpty()) return

            val absDelta = Math.abs(delta)
            val overshootMag = (absDelta * 0.15f).coerceIn(25f, 90f)
            val peak = if (delta >= 0) newKcal + overshootMag else newKcal - overshootMag

            val frame1Val = Math.round(oldKcal + delta * 0.40f)
            val frame2Val = Math.round(oldKcal + delta * 0.85f)
            val frame3Val = Math.round(peak)
            val frame4Val = Math.round(newKcal + (peak - newKcal) * 0.35f)
            val frame5Val = Math.max(0, Math.round(newKcal - (peak - newKcal) * 0.15f))
            val frame6Val = newKcal

            val frameValues = listOf(frame1Val, frame2Val, frame3Val, frame4Val, frame5Val, frame6Val)

            CoroutineScope(Dispatchers.Default).launch {
                // Pre-render all 6 gauge Bitmaps on Default background thread
                val bitmaps = frameValues.map { valKcal ->
                    createVintageRotatingWheelGaugeBitmap(440, 200, valKcal, target)
                }

                try {
                    delay(100) // Wait 100ms after Quick-Log dialog closes

                    val delays = listOf(50L, 50L, 55L, 60L, 60L)

                    // Push Frames 1 to 5 with smooth coroutine delay
                    for (f in 0 until 5) {
                        val kVal = frameValues[f]
                        val bmp = bitmaps[f]

                        for (id in ids) {
                            val views = RemoteViews(context.packageName, R.layout.widget_glassmorphic_hud)
                            views.setTextViewText(R.id.hud_glass_kcals, "$kVal")
                            views.setImageViewBitmap(R.id.hud_glass_dial, bmp)
                            appWidgetManager.partiallyUpdateAppWidget(id, views)
                        }

                        delay(delays[f])
                    }

                    // Frame 6 (Final exact settle and state persistence)
                    for (id in ids) {
                        updateAppWidget(context, appWidgetManager, id)
                    }
                } finally {
                    // Guarantee Bitmap memory is always freed
                    bitmaps.forEach { if (!it.isRecycled) it.recycle() }
                }
            }
        }

        fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val views = RemoteViews(context.packageName, R.layout.widget_glassmorphic_hud)

            val prefs = context.getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
            val consumed = prefs.getInt("cyber_consumed", 0)
            val burned = prefs.getInt("cyber_burned", 0)
            val target = prefs.getInt("cyber_target", 2432)

            val netCalories = Math.max(0, consumed - burned)
            val safeTarget = if (target > 0) target else 2432
            val isGoalReached = netCalories >= safeTarget

            // Primary Calorie Count & Target Subtitle
            views.setTextViewText(R.id.hud_glass_kcals, "$netCalories")

            if (isGoalReached) {
                views.setTextViewText(R.id.hud_glass_target_sub, "KCAL / TARGET REACHED")
                views.setTextColor(R.id.hud_glass_kcals, Color.parseColor("#E8C37D"))
                views.setTextColor(R.id.hud_glass_target_sub, Color.parseColor("#E8C37D"))
            } else {
                views.setTextViewText(R.id.hud_glass_target_sub, "KCAL / $safeTarget TARGET")
                views.setTextColor(R.id.hud_glass_kcals, Color.parseColor("#F2F2F2"))
                views.setTextColor(R.id.hud_glass_target_sub, Color.parseColor("#8A8A8A"))
            }

            // Render Vintage Rotating Mechanical Scale Gauge (440 x 200 px)
            val gaugeBitmap = createVintageRotatingWheelGaugeBitmap(440, 200, netCalories, safeTarget)
            views.setImageViewBitmap(R.id.hud_glass_dial, gaugeBitmap)

            // Auto-detect current meal based on time of day
            val calendar = java.util.Calendar.getInstance()
            val hour = calendar.get(java.util.Calendar.HOUR_OF_DAY)
            val minute = calendar.get(java.util.Calendar.MINUTE)
            val totalMins = hour * 60 + minute

            val mealExtra = when {
                totalMins in (5 * 60)..(11 * 60 + 29) -> "BREAKFAST"
                totalMins in (11 * 60 + 30)..(15 * 60 + 59) -> "LUNCH"
                totalMins in (16 * 60)..(19 * 60 + 29) -> "SNACKS"
                else -> "DINNER"
            }

            // Setup Quick Log Intent (+ LOG) for Glassmorphic Widget
            val logIntent = Intent(context, QuickLogActivity::class.java).apply {
                action = "com.example.gigacalori.ACTION_QUICK_LOG_GLASS_$mealExtra"
                putExtra("EXTRA_STYLE", "GLASS")
                putExtra("QUICK_LOG_MEAL", mealExtra)
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            }
            val logPendingIntent = PendingIntent.getActivity(
                context,
                303 + totalMins,
                logIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.hud_glass_quick_log_btn, logPendingIntent)

            // Setup Open App Intent (APP >)
            val openAppIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            }
            val openAppPendingIntent = PendingIntent.getActivity(
                context,
                302,
                openAppIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.hud_glass_open_app_btn, openAppPendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }

        private fun createVintageRotatingWheelGaugeBitmap(
            width: Int,
            height: Int,
            consumed: Int,
            target: Int
        ): Bitmap {
            val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(bitmap)

            val safeTarget = if (target > 0) target else 2432
            val isGoalReached = consumed >= safeTarget

            // Geometry - Wide Arc Window Spanning ~93% Widget Width
            val cx = width / 2f
            val cy = height * 1.02f

            val rOuter = 192f // Expanded scale width!
            val rInner = 105f

            val startAngle = 200f
            val sweepAngle = 140f

            val basePaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)

            // Closed Metallic Window Path
            val closedWindowPath = Path().apply {
                val outerRect = RectF(cx - rOuter, cy - rOuter, cx + rOuter, cy + rOuter)
                val innerRect = RectF(cx - rInner, cy - rInner, cx + rInner, cy + rInner)

                arcTo(outerRect, startAngle, sweepAngle, true)
                arcTo(innerRect, startAngle + sweepAngle, -sweepAngle, false)
                close()
            }

            // 1. BEZEL DROP SHADOW
            val shadowPaint = Paint(basePaint).apply {
                style = Paint.Style.STROKE
                strokeWidth = 12f
                color = Color.argb(140, 0, 0, 0)
            }
            canvas.drawPath(closedWindowPath, shadowPaint)

            // 2. RECESSED DIAL FACE (Opaque Dark Charcoal #222222 -> #121212)
            val dialShader = RadialGradient(
                cx, cy - 80f,
                rOuter,
                Color.parseColor("#222222"),
                Color.parseColor("#121212"),
                Shader.TileMode.CLAMP
            )
            val dialPaint = Paint(basePaint).apply {
                style = Paint.Style.FILL
                shader = dialShader
            }
            canvas.drawPath(closedWindowPath, dialPaint)

            // 3. GOAL REACHED AMBER GLOW (#E8C37D at low alpha)
            if (isGoalReached) {
                val goldGlowPaint = Paint(basePaint).apply {
                    style = Paint.Style.FILL
                    color = Color.parseColor("#33E8C37D")
                }
                canvas.drawPath(closedWindowPath, goldGlowPaint)
            }

            // 4. ROTATING NUMBERED DIAL WHEEL (MASKED TO WINDOW)
            canvas.save()
            canvas.clipPath(closedWindowPath)

            // Fixed Angular Scale: 100 kcal = 12 deg => 0.12 deg per kcal
            val degreesPerKcal = 0.12f
            val rotationAngle = -(consumed * degreesPerKcal)

            canvas.rotate(rotationAngle, cx, cy)

            val tickPaint = Paint(basePaint).apply {
                strokeCap = Paint.Cap.ROUND
                style = Paint.Style.STROKE
            }

            val scaleTextPaint = Paint(basePaint).apply {
                color = Color.parseColor("#E0E0E0")
                textSize = 17f
                typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
                textAlign = Paint.Align.CENTER
            }

            val scaleR = rOuter - 14f
            val minKcal = Math.max(0, consumed - 850)
            val maxKcal = consumed + 850

            // Loop over visible tick range in 50 KCAL steps
            val startTickKcal = (minKcal / 50) * 50
            var k = startTickKcal
            while (k <= maxKcal) {
                val tickAngleDeg = 270f + (k * degreesPerKcal) // 270 deg = Top Center 12 o'clock
                val angleRad = Math.toRadians(tickAngleDeg.toDouble())

                val isMajor = k % 250 == 0
                val tickLen = if (isMajor) 16f else 9f

                val x1 = cx + ((scaleR - tickLen) * Math.cos(angleRad)).toFloat()
                val y1 = cy + ((scaleR - tickLen) * Math.sin(angleRad)).toFloat()
                val x2 = cx + (scaleR * Math.cos(angleRad)).toFloat()
                val y2 = cy + (scaleR * Math.sin(angleRad)).toFloat()

                if (isMajor) {
                    tickPaint.color = Color.parseColor("#E0E0E0")
                    tickPaint.strokeWidth = 3.5f
                } else {
                    tickPaint.color = Color.parseColor("#666666")
                    tickPaint.strokeWidth = 1.8f
                }

                canvas.drawLine(x1, y1, x2, y2, tickPaint)

                // Major Tick Number Labels
                if (isMajor) {
                    val labelR = rInner + 30f
                    val lx = cx + (labelR * Math.cos(angleRad)).toFloat()
                    val ly = cy + (labelR * Math.sin(angleRad)).toFloat() + 5f

                    canvas.save()
                    canvas.rotate(tickAngleDeg + 90f, lx, ly)
                    canvas.drawText("$k", lx, ly, scaleTextPaint)
                    canvas.restore()
                }

                k += 50
            }

            // TARGET MARKER ON ROTATING WHEEL (Amber/Gold Glowing Tick & "TARGET")
            val targetAngleDeg = 270f + (safeTarget * degreesPerKcal)
            val targetRad = Math.toRadians(targetAngleDeg.toDouble())

            val targetTickPaint = Paint(basePaint).apply {
                strokeCap = Paint.Cap.ROUND
                style = Paint.Style.STROKE
                strokeWidth = 5f
                color = Color.parseColor("#FFC107")
            }
            val tx1 = cx + ((scaleR - 22f) * Math.cos(targetRad)).toFloat()
            val ty1 = cy + ((scaleR - 22f) * Math.sin(targetRad)).toFloat()
            val tx2 = cx + (scaleR * Math.cos(targetRad)).toFloat()
            val ty2 = cy + (scaleR * Math.sin(targetRad)).toFloat()

            canvas.drawLine(tx1, ty1, tx2, ty2, targetTickPaint)

            val targetLabelPaint = Paint(basePaint).apply {
                color = Color.parseColor("#FFC107")
                textSize = 13f
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
                textAlign = Paint.Align.CENTER
            }
            val targetLabelR = scaleR - 34f
            val tlx = cx + (targetLabelR * Math.cos(targetRad)).toFloat()
            val tly = cy + (targetLabelR * Math.sin(targetRad)).toFloat() + 4f

            canvas.save()
            canvas.rotate(targetAngleDeg + 90f, tlx, tly)
            canvas.drawText("TARGET", tlx, tly, targetLabelPaint)
            canvas.restore()

            // 5. CYLINDRICAL DEPTH VIGNETTE (EDGE SHADOWS)
            val leftShadowShader = RadialGradient(
                cx - rOuter + 20f, cy, 80f,
                Color.parseColor("#B0000000"),
                Color.parseColor("#00000000"),
                Shader.TileMode.CLAMP
            )
            val leftShadowPaint = Paint(basePaint).apply {
                style = Paint.Style.FILL
                shader = leftShadowShader
            }
            canvas.drawPath(closedWindowPath, leftShadowPaint)

            val rightShadowShader = RadialGradient(
                cx + rOuter - 20f, cy, 80f,
                Color.parseColor("#B0000000"),
                Color.parseColor("#00000000"),
                Shader.TileMode.CLAMP
            )
            val rightShadowPaint = Paint(basePaint).apply {
                style = Paint.Style.FILL
                shader = rightShadowShader
            }
            canvas.drawPath(closedWindowPath, rightShadowPaint)

            canvas.restore() // End clipPath

            // 6. CLOSED METALLIC BEZEL FRAME (#6E6E6E -> #3A3A3A -> #525252)
            val bezelShader = LinearGradient(
                cx - rOuter, cy - rOuter,
                cx + rOuter, cy + rOuter,
                intArrayOf(
                    Color.parseColor("#6E6E6E"),
                    Color.parseColor("#3A3A3A"),
                    Color.parseColor("#525252")
                ),
                floatArrayOf(0.0f, 0.5f, 1.0f),
                Shader.TileMode.CLAMP
            )
            val bezelFramePaint = Paint(basePaint).apply {
                style = Paint.Style.STROKE
                strokeWidth = 10f
                shader = bezelShader
            }
            canvas.drawPath(closedWindowPath, bezelFramePaint)

            // Bezel Inner Highlight
            val bezelHighlightPaint = Paint(basePaint).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2f
                color = Color.parseColor("#4D888888")
            }
            canvas.drawPath(closedWindowPath, bezelHighlightPaint)

            // 7. FIXED DEAD-CENTER CRIMSON-RED NEEDLE (#E03A2B) - PERMANENTLY AT 12 O'CLOCK
            val needleColor = if (isGoalReached) Color.parseColor("#E8C37D") else Color.parseColor("#E03A2B")

            val needleStartR = rInner + 2f
            val needleEndR = scaleR - 2f

            val nX = cx
            val nYstart = cy - needleStartR
            val nYend = cy - needleEndR

            val halfBaseWidth = 5.5f

            // Needle Under-Shadow
            val shadowNeedlePath = Path().apply {
                moveTo(nX - halfBaseWidth + 3f, nYstart + 2f)
                lineTo(nX + halfBaseWidth + 3f, nYstart + 2f)
                lineTo(nX + 3f, nYend + 2f)
                close()
            }
            val needleShadowPaint = Paint(basePaint).apply {
                style = Paint.Style.FILL
                color = Color.argb(160, 0, 0, 0)
            }
            canvas.drawPath(shadowNeedlePath, needleShadowPaint)

            // Sharp Fixed Red Needle Triangle Path
            val needlePath = Path().apply {
                moveTo(nX - halfBaseWidth, nYstart)
                lineTo(nX + halfBaseWidth, nYstart)
                lineTo(nX, nYend)
                close()
            }
            val needlePaint = Paint(basePaint).apply {
                style = Paint.Style.FILL
                color = needleColor
            }
            canvas.drawPath(needlePath, needlePaint)

            // Thin Red Precision Hairline to Outer Bezel
            val hairlinePaint = Paint(basePaint).apply {
                color = needleColor
                strokeWidth = 2.0f
            }
            canvas.drawLine(nX, nYstart, nX, cy - rOuter + 2f, hairlinePaint)

            // 8. GLASS REFLECTION SHEEN (Soft diagonal white sheen)
            val sheenShader = LinearGradient(
                cx - 80f, cy - rOuter,
                cx + 80f, cy - rInner,
                Color.parseColor("#20FFFFFF"),
                Color.parseColor("#00FFFFFF"),
                Shader.TileMode.CLAMP
            )
            val sheenPaint = Paint(basePaint).apply {
                style = Paint.Style.FILL
                shader = sheenShader
            }
            canvas.drawPath(closedWindowPath, sheenPaint)

            return bitmap
        }
    }
}
