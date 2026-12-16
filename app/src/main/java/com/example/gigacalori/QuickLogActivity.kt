package com.example.gigacalori

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.speech.RecognizerIntent
import android.view.View
import android.view.Window
import android.view.WindowManager
import android.view.inputmethod.EditorInfo
import android.widget.EditText
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import com.example.gigacalori.widget.GlassmorphicHudWidgetProvider
import com.example.gigacalori.widget.MetabolicHudWidgetProvider
import com.example.gigacalori.widget.QuickAddWidgetProvider
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class QuickLogActivity : AppCompatActivity() {

    private data class FoodRef(val kcal: Int, val std: Int, val pieceGrams: Int, val unit: String)

    private val foodDb: Map<String, FoodRef> by lazy { loadFoodDbFromAssets() }
    private var dialogInputEdit: EditText? = null

    private val voiceLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val matches = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            if (!matches.isNullOrEmpty()) {
                val best = pickBestVoiceMatch(matches.take(5))
                dialogInputEdit?.setText(best)
                dialogInputEdit?.setSelection(best.length)
            }
        }
    }

    private fun pickBestVoiceMatch(candidates: List<String>): String {
        var best = candidates.first()
        var bestScore = -1
        for (cand in candidates) {
            val norm = parseWordToNumber(cand.uppercase(Locale.getDefault()))
            var score = 0
            for (fk in foodDb.keys) {
                if (fk.length >= 3 && Regex("\\b" + Regex.escape(fk) + "\\b").containsMatchIn(norm)) {
                    score += fk.length
                }
            }
            if (score > bestScore) {
                bestScore = score
                best = cand
            }
        }
        return best
    }

    private fun loadFoodDbFromAssets(): Map<String, FoodRef> {
        val map = mutableMapOf<String, FoodRef>()
        try {
            val jsonStr = assets.open("food_db.json").bufferedReader().use { it.readText() }
            val root = JSONObject(jsonStr)
            val keys = root.keys()
            while (keys.hasNext()) {
                val key = keys.next()
                val obj = root.getJSONObject(key)
                map[key] = FoodRef(
                    kcal = obj.optInt("kcal", 150),
                    std = obj.optInt("std", 100).coerceAtLeast(1),
                    pieceGrams = obj.optInt("pieceGrams", 100).coerceAtLeast(1),
                    unit = obj.optString("unit", "G")
                )
            }
        } catch (_: Exception) {
            map["EGG"] = FoodRef(155, 100, 50, "G")
            map["ROTI"] = FoodRef(297, 100, 35, "G")
        }
        return map
    }

    private fun parseWordToNumber(str: String): String {
        return str
            .replace(Regex("\\bONE\\b"), "1")
            .replace(Regex("\\bTWO\\b"), "2")
            .replace(Regex("\\bTHREE\\b"), "3")
            .replace(Regex("\\bFOUR\\b"), "4")
            .replace(Regex("\\bFIVE\\b"), "5")
            .replace(Regex("\\bSIX\\b"), "6")
            .replace(Regex("\\bSEVEN\\b"), "7")
            .replace(Regex("\\bEIGHT\\b"), "8")
            .replace(Regex("\\bNINE\\b"), "9")
            .replace(Regex("\\bTEN\\b"), "10")
            .replace(Regex("\\bHALF\\b"), "0.5")
            .replace(Regex("\\bBTR\\b"), "BUTTER")
            .replace(Regex("\\b(CHKN|CHCIKEN|CHIKEN|CHICKN)\\b"), "CHICKEN")
            .replace(Regex("\\bPANER\\b"), "PANEER")
            .replace(Regex("\\bPOHE\\b"), "POHA")
            .replace(Regex("\\b(WONGA|BANGA|WANGA)\\b"), "VANGA")
            .replace(Regex("\\bTHALI\\s*FEET\\b"), "THALIPEETH")
            .replace(Regex("\\b(MISSILE|MISAL)\\s*POWER\\b"), "MISAL PAV")
            .replace(Regex("\\bJUNKA\\b"), "ZUNKA")
            .replace(Regex("\\bBAKERY\\b"), "BHAKRI")
            .replace(Regex("\\bMASOOR\\s*DOLL\\b"), "MASOOR DAL")
    }

    private fun getAutoMealName(): String {
        val calendar = java.util.Calendar.getInstance()
        val hour = calendar.get(java.util.Calendar.HOUR_OF_DAY)
        val minute = calendar.get(java.util.Calendar.MINUTE)
        val totalMins = hour * 60 + minute
        return when {
            totalMins in (5 * 60)..(11 * 60 + 29) -> "BREAKFAST"
            totalMins in (11 * 60 + 30)..(15 * 60 + 59) -> "LUNCH"
            totalMins in (16 * 60)..(19 * 60 + 29) -> "SNACKS"
            else -> "DINNER"
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        val prefs = getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
        val activeTheme = prefs.getString("cyber_theme", "GREEN") ?: "GREEN"
        val extraStyle = intent.getStringExtra("EXTRA_STYLE")
        val isGlass = extraStyle == "GLASS" || activeTheme == "GLASS"

        if (isGlass) {
            supportRequestWindowFeature(Window.FEATURE_NO_TITLE)
        }

        super.onCreate(savedInstanceState)
        setContentView(R.layout.dialog_quick_log)

        val dialogWidth = (resources.displayMetrics.widthPixels * 0.70).toInt()
        window.setLayout(dialogWidth, WindowManager.LayoutParams.WRAP_CONTENT)
        window.addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
        window.setDimAmount(if (isGlass) 0.75f else 0.65f)
        if (isGlass && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            window.addFlags(WindowManager.LayoutParams.FLAG_BLUR_BEHIND)
            window.attributes = window.attributes.apply {
                blurBehindRadius = 28
            }
        }

        val rootLayout = findViewById<View>(R.id.dialog_root_layout)
        val mealName = intent.getStringExtra("QUICK_LOG_MEAL") ?: getAutoMealName()
        val headerTitle = findViewById<TextView>(R.id.dialog_header_title)
        val subtitle = findViewById<TextView>(R.id.dialog_subtitle)
        val inputEdit = findViewById<EditText>(R.id.dialog_input_edit)
        dialogInputEdit = inputEdit
        val btnMic = findViewById<ImageView>(R.id.dialog_btn_mic)
        val btnCancel = findViewById<TextView>(R.id.dialog_btn_cancel)
        val btnSubmit = findViewById<TextView>(R.id.dialog_btn_submit)

        if (isGlass) {
            // Smoked-Glass Minimalist UI for Vintage Scale Widget
            rootLayout?.setBackgroundResource(R.drawable.dialog_bg_glass)
            inputEdit.setBackgroundResource(R.drawable.dialog_input_bg_glass)
            btnMic?.setBackgroundResource(R.drawable.dialog_input_bg_glass)
            btnMic?.setColorFilter(Color.parseColor("#F2F2F2"))
            btnSubmit.setBackgroundResource(R.drawable.dialog_btn_bg_glass_red)
            btnCancel.background = null

            headerTitle.typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
            headerTitle.text = "QUICK LOG · $mealName"
            headerTitle.setTextColor(Color.parseColor("#F2F2F2"))
            headerTitle.textSize = 13f
            headerTitle.letterSpacing = 0.08f

            subtitle.typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
            subtitle.text = "Enter intake (e.g. 2 roti and dal)"
            subtitle.setTextColor(Color.parseColor("#8A8A8A"))
            subtitle.textSize = 11f

            inputEdit.setTextColor(Color.parseColor("#F2F2F2"))
            inputEdit.setHintTextColor(Color.parseColor("#6E6E6E"))
            inputEdit.typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)

            btnCancel.text = "Cancel"
            btnCancel.setTextColor(Color.parseColor("#9E9E9E"))
            btnCancel.textSize = 13f
            btnCancel.typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)

            btnSubmit.text = "Log"
            btnSubmit.setTextColor(Color.parseColor("#F5F5F5"))
            btnSubmit.textSize = 13f
            btnSubmit.typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        } else {
            // Default Fallback Theme Styling
            when (activeTheme) {
                "PURPLE" -> {
                    rootLayout?.setBackgroundResource(R.drawable.widget_bg_purple)
                    inputEdit.setBackgroundResource(R.drawable.widget_btn_bg_purple)
                    btnMic?.setBackgroundResource(R.drawable.widget_btn_bg_purple)
                    btnSubmit.setBackgroundResource(R.drawable.widget_btn_bg_purple)
                    btnCancel.setBackgroundResource(R.drawable.widget_btn_bg_purple)

                    headerTitle.setTextColor(Color.parseColor("#F472B6"))
                    subtitle.setTextColor(Color.parseColor("#93C5FD"))
                    inputEdit.setTextColor(Color.parseColor("#FFFFFF"))
                    inputEdit.setHintTextColor(Color.parseColor("#8093C5FD"))
                    btnSubmit.setTextColor(Color.parseColor("#FFFFFF"))
                    btnCancel.setTextColor(Color.parseColor("#F43F5E"))
                    btnMic?.setColorFilter(Color.parseColor("#FFFFFF"))
                }
                "BEIGE" -> {
                    rootLayout?.setBackgroundResource(R.drawable.widget_bg_beige)
                    inputEdit.setBackgroundResource(R.drawable.widget_btn_bg_beige)
                    btnMic?.setBackgroundResource(R.drawable.widget_btn_bg_beige)
                    btnSubmit.setBackgroundResource(R.drawable.widget_btn_bg_beige)
                    btnCancel.setBackgroundResource(R.drawable.widget_btn_bg_beige)

                    headerTitle.setTextColor(Color.parseColor("#0044AA"))
                    subtitle.setTextColor(Color.parseColor("#555555"))
                    inputEdit.setTextColor(Color.parseColor("#1A1A1A"))
                    inputEdit.setHintTextColor(Color.parseColor("#777777"))
                    btnSubmit.setTextColor(Color.parseColor("#FFFFFF"))
                    btnCancel.setTextColor(Color.parseColor("#FF8C00"))
                    btnMic?.setColorFilter(Color.parseColor("#FFFFFF"))
                }
                else -> {
                    rootLayout?.setBackgroundResource(R.drawable.widget_bg)
                    inputEdit.setBackgroundResource(R.drawable.widget_btn_bg)
                    btnMic?.setBackgroundResource(R.drawable.widget_btn_bg)
                    btnSubmit.setBackgroundResource(R.drawable.widget_btn_bg)
                    btnCancel.setBackgroundResource(R.drawable.widget_btn_bg)

                    headerTitle.setTextColor(Color.parseColor("#00FF66"))
                    subtitle.setTextColor(Color.parseColor("#008837"))
                    inputEdit.setTextColor(Color.parseColor("#00FF66"))
                    inputEdit.setHintTextColor(Color.parseColor("#005522"))
                    btnSubmit.setTextColor(Color.parseColor("#00FF66"))
                    btnCancel.setTextColor(Color.parseColor("#FF3344"))
                    btnMic?.setColorFilter(Color.parseColor("#00FF66"))
                }
            }

            headerTitle.text = "> QUICK LOG // [ $mealName ]"
        }

        btnMic?.setOnClickListener {
            try {
                val voiceIntent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN")
                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "en-IN")
                    putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                    putExtra(RecognizerIntent.EXTRA_PROMPT, "SPEAK FOOD TO LOG...")
                }
                voiceLauncher.launch(voiceIntent)
            } catch (_: Exception) {
                Toast.makeText(this, "Voice recognition unavailable", Toast.LENGTH_SHORT).show()
            }
        }

        btnCancel.setOnClickListener { finish() }

        btnSubmit.setOnClickListener {
            submitLog(inputEdit.text.toString(), mealName)
        }

        inputEdit.setOnEditorActionListener { _, actionId, _ ->
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                submitLog(inputEdit.text.toString(), mealName)
                true
            } else {
                false
            }
        }
    }

    private fun submitLog(input: String, mealName: String) {
        val rawInput = input.trim().uppercase()
        if (rawInput.isEmpty()) {
            finish()
            return
        }

        val valStr = parseWordToNumber(rawInput)
        val parts = valStr.split(" AND ", " WITH ", "+", " , ", ",")
        var totalKcal = 0
        val itemNames = mutableListOf<String>()

        val sortedFoods = foodDb.keys.sortedByDescending { it.length }

        parts.forEach { part ->
            val p = part.trim().uppercase()
            if (p.isNotEmpty()) {
                val weightMatch = Regex("(\\d+(?:\\.\\d+)?)\\s*(KG|GRAMS|GRAM|GMS|GM|G|ML|PCS|PC|PIECES|PIECE|SLICES|SLICE)").find(p)
                val countMatch = Regex("^(\\d+(?:\\.\\d+)?)\\s*").find(p)

                var multiplier = 1.0
                val matchedUnit = weightMatch?.groupValues?.getOrNull(2) ?: ""
                if (weightMatch != null && (matchedUnit == "G" || matchedUnit == "GM" || matchedUnit == "GMS" || matchedUnit == "GRAM" || matchedUnit == "GRAMS" || matchedUnit == "ML" || matchedUnit == "KG")) {
                    val baseVal = weightMatch.groupValues[1].toDoubleOrNull() ?: 1.0
                    multiplier = if (matchedUnit == "KG") baseVal * 1000.0 else baseVal
                } else if (countMatch != null) {
                    multiplier = countMatch.groupValues[1].toDoubleOrNull() ?: 1.0
                }

                var foundFood: FoodRef? = null
                var foodKey: String? = null

                val cleanP = p.replace(Regex("\\s+"), "")
                for (food in sortedFoods) {
                    val cleanFood = food.replace(Regex("\\s+"), "")
                    if (cleanP.contains(cleanFood)) {
                        foundFood = foodDb[food]
                        foodKey = food
                        break
                    }
                }

                var finalKcal: Int
                var displayName: String

                if (foundFood != null && foodKey != null) {
                    val hasExplicitWeight = weightMatch != null && (matchedUnit == "G" || matchedUnit == "GM" || matchedUnit == "GMS" || matchedUnit == "GRAM" || matchedUnit == "GRAMS" || matchedUnit == "ML" || matchedUnit == "KG")
                    val totalWeight = if (hasExplicitWeight) {
                        multiplier
                    } else {
                        multiplier * foundFood.pieceGrams
                    }
                    finalKcal = Math.floor((foundFood.kcal * totalWeight) / foundFood.std.toDouble()).toInt()
                    displayName = if (hasExplicitWeight) {
                        "${totalWeight.toInt()}${foundFood.unit} $foodKey"
                    } else {
                        "${if (multiplier % 1.0 == 0.0) multiplier.toInt() else multiplier} $foodKey"
                    }
                } else {
                    finalKcal = Math.floor(150.0 * multiplier).toInt()
                    displayName = "${if (multiplier % 1.0 == 0.0) multiplier.toInt() else multiplier}x $p"
                }

                totalKcal += finalKcal
                itemNames.add(displayName)
            }
        }

        saveToSharedPreferences(mealName, itemNames.joinToString(" + "), totalKcal)

        Toast.makeText(this, "[ LOGGED $totalKcal KCAL TO $mealName ]", Toast.LENGTH_SHORT).show()
        finish()
    }

    private fun saveToSharedPreferences(mealName: String, itemName: String, kcal: Int) {
        val prefs = getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
        val todayDate = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
        val lastDate = prefs.getString("cyber_last_date", null)

        var currentConsumed = prefs.getInt("cyber_consumed", 0)
        var unitsArray: JSONArray

        if (lastDate != todayDate) {
            currentConsumed = 0
            editor(prefs) {
                putString("cyber_last_date", todayDate)
                putInt("cyber_burned", 0)
                putString("cyber_activities", "[]")
            }

            unitsArray = JSONArray().apply {
                put(JSONObject().put("id", "UNIT_01").put("label", "BREAKFAST").put("items", JSONArray()))
                put(JSONObject().put("id", "UNIT_02").put("label", "LUNCH").put("items", JSONArray()))
                put(JSONObject().put("id", "UNIT_03").put("label", "SNACKS").put("items", JSONArray()))
                put(JSONObject().put("id", "UNIT_04").put("label", "DINNER").put("items", JSONArray()))
            }
        } else {
            val unitsJsonStr = prefs.getString("cyber_units", null)
            unitsArray = if (unitsJsonStr != null) {
                JSONArray(unitsJsonStr)
            } else {
                JSONArray().apply {
                    put(JSONObject().put("id", "UNIT_01").put("label", "BREAKFAST").put("items", JSONArray()))
                    put(JSONObject().put("id", "UNIT_02").put("label", "LUNCH").put("items", JSONArray()))
                    put(JSONObject().put("id", "UNIT_03").put("label", "SNACKS").put("items", JSONArray()))
                    put(JSONObject().put("id", "UNIT_04").put("label", "DINNER").put("items", JSONArray()))
                }
            }
        }

        val oldKcal = currentConsumed
        val newKcal = currentConsumed + kcal
        val targetKcal = prefs.getInt("cyber_target", 2432)

        currentConsumed = newKcal

        val editor = prefs.edit()
        editor.putInt("cyber_consumed", currentConsumed)

        val unitMap = mapOf("BREAKFAST" to "UNIT_01", "LUNCH" to "UNIT_02", "SNACKS" to "UNIT_03", "DINNER" to "UNIT_04")
        val targetUnitId = unitMap[mealName] ?: "UNIT_01"

        for (i in 0 until unitsArray.length()) {
            val unitObj = unitsArray.getJSONObject(i)
            if (unitObj.getString("id") == targetUnitId) {
                val items = unitObj.getJSONArray("items")
                items.put(JSONObject().put("name", itemName).put("kcal", kcal))
                break
            }
        }

        editor.putString("cyber_units", unitsArray.toString())
        editor.apply()

        // Trigger Instant Multi-Widget Update & 6-Frame Mechanical Bounce Animation
        QuickAddWidgetProvider.triggerWidgetUpdate(this)
        MetabolicHudWidgetProvider.triggerWidgetUpdate(this)
        GlassmorphicHudWidgetProvider.triggerScaleBounceAnimation(this, oldKcal, newKcal, targetKcal)
    }

    private inline fun editor(prefs: android.content.SharedPreferences, action: android.content.SharedPreferences.Editor.() -> Unit) {
        val editor = prefs.edit()
        action(editor)
        editor.apply()
    }
}
