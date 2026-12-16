package com.example.gigacalori

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.speech.RecognizerIntent
import android.util.Log
import android.view.HapticFeedbackConstants
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.gigacalori.protocol.data.ProtocolBufferDatabase
import com.example.gigacalori.widget.GlassmorphicHudWidgetProvider
import com.example.gigacalori.widget.MetabolicHudWidgetProvider
import com.example.gigacalori.widget.QuickAddWidgetProvider
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var cachedFoodDbJson: String? = null

    private val voiceLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val matches = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            val spokenText = matches?.firstOrNull()?.trim()
            if (!spokenText.isNullOrEmpty() && ::webView.isInitialized) {
                val candidatesJson = JSONArray(matches.take(5)).toString()
                webView.evaluateJavascript(
                    "if(window.onNativeVoiceResult){ window.onNativeVoiceResult(${JSONObject.quote(spokenText)}, $candidatesJson); }",
                    null
                )
            }
        }
    }

    inner class WebAppInterface(private val context: Context) {
        @JavascriptInterface
        fun saveTheme(theme: String) {
            val prefs = context.getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
            prefs.edit().putString("cyber_theme", theme).apply()
            runOnUiThread { syncSystemBarsForTheme(theme) }
            QuickAddWidgetProvider.triggerWidgetUpdate(context)
            MetabolicHudWidgetProvider.triggerWidgetUpdate(context)
            GlassmorphicHudWidgetProvider.triggerWidgetUpdate(context)
        }

        @JavascriptInterface
        fun getAppVersion(): String {
            return try {
                @Suppress("DEPRECATION")
                packageManager.getPackageInfo(packageName, 0).versionName ?: "3.1.3"
            } catch (_: Exception) {
                "3.1.3"
            }
        }

        @JavascriptInterface
        fun hapticImpact(type: String) {
            runOnUiThread {
                if (!::webView.isInitialized) return@runOnUiThread
                val flag = when (type) {
                    "tick" -> HapticFeedbackConstants.CLOCK_TICK
                    "confirm" -> if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        HapticFeedbackConstants.CONFIRM
                    } else {
                        HapticFeedbackConstants.LONG_PRESS
                    }
                    else -> HapticFeedbackConstants.KEYBOARD_TAP
                }
                webView.performHapticFeedback(flag)
            }
        }

        @JavascriptInterface
        fun saveGoal(goal: String) {
            val prefs = context.getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
            prefs.edit().putString("cyber_goal", goal).apply()
            QuickAddWidgetProvider.triggerWidgetUpdate(context)
            MetabolicHudWidgetProvider.triggerWidgetUpdate(context)
            GlassmorphicHudWidgetProvider.triggerWidgetUpdate(context)
        }

        @JavascriptInterface
        fun syncTarget(target: Int) {
            val prefs = context.getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
            prefs.edit().putInt("cyber_target", target).apply()
            QuickAddWidgetProvider.triggerWidgetUpdate(context)
            MetabolicHudWidgetProvider.triggerWidgetUpdate(context)
            GlassmorphicHudWidgetProvider.triggerWidgetUpdate(context)
        }

        @JavascriptInterface
        fun syncStorage(consumed: Int, unitsJson: String) {
            val prefs = context.getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
            prefs.edit()
                .putInt("cyber_consumed", consumed)
                .putString("cyber_units", unitsJson)
                .apply()
            QuickAddWidgetProvider.triggerWidgetUpdate(context)
            MetabolicHudWidgetProvider.triggerWidgetUpdate(context)
            GlassmorphicHudWidgetProvider.triggerWidgetUpdate(context)
        }

        @JavascriptInterface
        fun getFoodDbJson(): String {
            return cachedFoodDbJson ?: try {
                assets.open("food_db.json").bufferedReader().use { it.readText() }.also {
                    cachedFoodDbJson = it
                }
            } catch (_: Exception) {
                "{}"
            }
        }

        @JavascriptInterface
        fun getStashedProtocolsJson(): String {
            return try {
                val db = ProtocolBufferDatabase.getInstance(context)
                val list = runBlocking(Dispatchers.IO) { db.getAllActiveStashedProtocols() }
                val arr = JSONArray()
                for (item in list) {
                    arr.put(JSONObject().apply {
                        put("id", item.id)
                        put("title", item.title)
                        put("sourceUrl", item.sourceUrl)
                        put("targetSplit", item.targetSplit)
                        put("formNotes", item.formNotes)
                    })
                }
                arr.toString()
            } catch (_: Exception) {
                "[]"
            }
        }

        @JavascriptInterface
        fun consumeStashedProtocol(id: Long) {
            CoroutineScope(Dispatchers.IO).launch {
                try {
                    ProtocolBufferDatabase.getInstance(context).markAsInactive(id)
                } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun startVoiceLog() {
            runOnUiThread {
                try {
                    val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN")
                        putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "en-IN")
                        putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                        putExtra(RecognizerIntent.EXTRA_PROMPT, "SPEAK FOOD OR COMMAND...")
                    }
                    voiceLauncher.launch(intent)
                } catch (_: Exception) {
                    webView.evaluateJavascript(
                        "if(window.onNativeVoiceError){ window.onNativeVoiceError('VOICE_UNAVAILABLE'); }",
                        null
                    )
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Hide ActionBar for immersive Cyberpunk feel
        supportActionBar?.hide()

        // Enable WebView debugging only in debuggable builds
        val isDebuggable = (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
        WebView.setWebContentsDebuggingEnabled(isDebuggable)

        webView = WebView(this)
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }

        webView.addJavascriptInterface(WebAppInterface(this), "AndroidHost")

        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                Log.d("WebView", "Page finished loading: $url")
                syncQuickLogFromPrefs()
                checkQuickLogIntent(intent)
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                Log.d("WebViewConsole", "${consoleMessage?.message()} -- From line ${consoleMessage?.lineNumber()} of ${consoleMessage?.sourceId()}")
                return true
            }
        }

        webView.loadUrl("file:///android_asset/index.html")
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val rootContainer = android.widget.FrameLayout(this).apply {
            addView(
                webView,
                android.widget.FrameLayout.LayoutParams(
                    android.widget.FrameLayout.LayoutParams.MATCH_PARENT,
                    android.widget.FrameLayout.LayoutParams.MATCH_PARENT
                )
            )
        }
        setContentView(rootContainer)
        val initialTheme = getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
            .getString("cyber_theme", "GREEN") ?: "GREEN"
        syncSystemBarsForTheme(initialTheme)
        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, insets ->
            val sysBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            val bottomInset = maxOf(sysBars.bottom, ime.bottom)
            view.setPadding(sysBars.left, sysBars.top, sysBars.right, bottomInset)
            WindowInsetsCompat.CONSUMED
        }

        val backCallback = object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (!::webView.isInitialized) {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                    return
                }
                webView.evaluateJavascript("window.handleNativeBack ? window.handleNativeBack() : false;") { result ->
                    if (result != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                        isEnabled = true
                    }
                }
            }
        }
        onBackPressedDispatcher.addCallback(this, backCallback)
    }

    private fun syncSystemBarsForTheme(theme: String) {
        val hex = when (theme) {
            "GLASS" -> "#07080B"
            "PURPLE" -> "#111827"
            "BEIGE" -> "#B5B0A7"
            else -> "#050607"
        }
        val colorInt = Color.parseColor(hex)
        window.decorView.setBackgroundColor(colorInt)
        @Suppress("DEPRECATION")
        window.statusBarColor = colorInt
        @Suppress("DEPRECATION")
        window.navigationBarColor = colorInt
        val isLight = theme == "BEIGE"
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = isLight
            isAppearanceLightNavigationBars = isLight
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        syncQuickLogFromPrefs()
        checkQuickLogIntent(intent)
    }

    override fun onResume() {
        super.onResume()
        syncQuickLogFromPrefs()
    }

    private fun syncQuickLogFromPrefs() {
        val prefs = getSharedPreferences("cyber_storage", Context.MODE_PRIVATE)
        val consumed = prefs.getInt("cyber_consumed", -1)
        val target = prefs.getInt("cyber_target", -1)
        val units = prefs.getString("cyber_units", null)
        val theme = prefs.getString("cyber_theme", "GREEN") ?: "GREEN"
        val goal = prefs.getString("cyber_goal", "MAINTAIN") ?: "MAINTAIN"

        if (consumed >= 0) {
            webView.evaluateJavascript("localStorage.setItem('cyber_consumed', '$consumed');", null)
        }
        if (target >= 0) {
            webView.evaluateJavascript("localStorage.setItem('cyber_target', '$target');", null)
        }
        if (!units.isNullOrEmpty()) {
            val quotedUnits = JSONObject.quote(units)
            webView.evaluateJavascript("localStorage.setItem('cyber_units', $quotedUnits);", null)
        }
        webView.evaluateJavascript("localStorage.setItem('cyber_theme', ${JSONObject.quote(theme)});", null)
        webView.evaluateJavascript("localStorage.setItem('cyber_goal', ${JSONObject.quote(goal)});", null)

        // Real-time synchronization call to React state
        webView.evaluateJavascript("if(window.syncFromNativeStorage){ window.syncFromNativeStorage(); }", null)
    }

    private fun checkQuickLogIntent(intent: Intent?) {
        val mealExtra = intent?.getStringExtra("QUICK_LOG_MEAL")
        if (!mealExtra.isNullOrEmpty()) {
            Log.d("QuickAddWidget", "Quick log triggered for: $mealExtra")
            webView.postDelayed({
                webView.evaluateJavascript("if(window.triggerQuickLog){ window.triggerQuickLog(${JSONObject.quote(mealExtra)}); }", null)
            }, 300)
            intent.removeExtra("QUICK_LOG_MEAL")
        }
    }
}
