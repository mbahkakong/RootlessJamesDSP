package me.timschneeberger.rootlessjamesdsp.activity

import android.annotation.SuppressLint
import android.content.Intent
import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.activity.result.contract.ActivityResultContracts
import me.timschneeberger.rootlessjamesdsp.liveprog.EelNumberRangeProperty
import me.timschneeberger.rootlessjamesdsp.liveprog.EelParser
import me.timschneeberger.rootlessjamesdsp.utils.Constants
import me.timschneeberger.rootlessjamesdsp.utils.extensions.ContextExtensions.sendLocalBroadcast
import org.json.JSONArray
import org.json.JSONObject
import timber.log.Timber

/**
 * Layar kontrol bergaya DLMS untuk skrip Liveprog "DLMS Pro".
 * UI = WebView (assets/dlms/index.html). Nilai parameter ditulis ke file skrip
 * (sama seperti layar parameter standar), lalu satu broadcast reload dikirim.
 */
class DlmsActivity : BaseActivity() {
    private val eelParser = EelParser()
    private var path = ""
    private lateinit var web: WebView

    private var exportText: String? = null

    private val exportLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val uri = result.data?.data
        val text = exportText
        exportText = null
        if (result.resultCode == Activity.RESULT_OK && uri != null && text != null) {
            try {
                contentResolver.openOutputStream(uri, "wt")!!.bufferedWriter().use { it.write(text) }
                notifyJs("dlmsMsg", "Preset diekspor")
            } catch (ex: Exception) {
                Timber.e(ex, "DLMS export failed")
                notifyJs("dlmsMsg", "Gagal mengekspor")
            }
        }
    }

    private val importLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val uri = result.data?.data
        if (result.resultCode == Activity.RESULT_OK && uri != null) {
            try {
                val text = contentResolver.openInputStream(uri)!!.bufferedReader().use { reader ->
                    val out = StringBuilder()
                    val buffer = CharArray(8192)
                    while (true) {
                        val count = reader.read(buffer)
                        if (count < 0) break
                        out.append(buffer, 0, count)
                        require(out.length <= 1_000_000) { "File too large" }
                    }
                    out.toString()
                }
                notifyJs("dlmsImport", text)
            } catch (ex: Exception) {
                Timber.e(ex, "DLMS import failed")
                notifyJs("dlmsMsg", "Gagal membaca file")
            }
        }
    }

    private fun notifyJs(function: String, argument: String) {
        if (::web.isInitialized) web.evaluateJavascript("window.$function(${JSONObject.quote(argument)})", null)
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        path = intent.getStringExtra(LiveprogParamsActivity.EXTRA_TARGET_FILE) ?: ""
        eelParser.load(path, true)
        if (!eelParser.isFileLoaded) {
            finish()
            return
        }

        web = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            setBackgroundColor(Color.parseColor("#0b0d10"))
            fitsSystemWindows = true
            addJavascriptInterface(Bridge(), "Android")
        }
        setContentView(web)
        web.loadUrl("file:///android_asset/dlms/index.html")
    }

    override fun onDestroy() {
        if (::web.isInitialized) web.destroy()
        super.onDestroy()
    }

    inner class Bridge {
        /** Daftar parameter + nilai saat ini dari file skrip. */
        @JavascriptInterface
        fun getState(): String {
            eelParser.load(path, true)
            val arr = JSONArray()
            eelParser.properties.forEach { p ->
                if (p is EelNumberRangeProperty<*>) {
                    arr.put(
                        JSONObject()
                            .put("k", p.key)
                            .put("v", p.value.toDouble())
                            .put("min", p.minimum.toDouble())
                            .put("max", p.maximum.toDouble())
                            .put("step", p.step.toDouble())
                    )
                }
            }
            return JSONObject().put("params", arr).toString()
        }

        /** Terapkan banyak nilai sekaligus, lalu reload skrip satu kali. */
        @Suppress("UNCHECKED_CAST")
        @JavascriptInterface
        fun apply(json: String) {
            try {
                val o = JSONObject(json)
                eelParser.load(path, true)
                var changed = false
                eelParser.properties.toList().forEach { p ->
                    if (p is EelNumberRangeProperty<*> && o.has(p.key)) {
                        val fp = p as EelNumberRangeProperty<Float>
                        val nv = fp.validateRange(o.getDouble(p.key).toFloat())
                        if (nv != fp.value) {
                            fp.value = nv
                            eelParser.manipulateProperty(fp)
                            changed = true
                        }
                    }
                }
                if (changed) {
                    runOnUiThread { this@DlmsActivity.sendLocalBroadcast(Intent(Constants.ACTION_SERVICE_RELOAD_LIVEPROG)) }
                }
            } catch (ex: Exception) {
                Timber.e(ex, "DLMS apply failed")
            }
        }

        /** Preset buatan pengguna (disimpan di penyimpanan aplikasi). */
        @JavascriptInterface
        fun loadPresets(): String =
            getSharedPreferences("dlms_ui", android.content.Context.MODE_PRIVATE).getString("presets", "{}") ?: "{}"

        @JavascriptInterface
        fun savePresets(json: String) {
            getSharedPreferences("dlms_ui", android.content.Context.MODE_PRIVATE).edit().putString("presets", json).apply()
        }

        /** Isi file skrip yang sedang aktif. */
        @JavascriptInterface
        fun readScript(): String = try { java.io.File(path).readText() } catch (e: Exception) { "" }

        /** Baca file bawaan dari assets (mis. Liveprog/dlms_pro.eel). */
        @JavascriptInterface
        fun readAsset(name: String): String =
            try { assets.open(name).bufferedReader().use { it.readText() } } catch (e: Exception) { "" }

        /** Tulis ulang skrip aktif lalu reload DSP satu kali. */
        @JavascriptInterface
        fun writeScript(text: String): Boolean {
            return try {
                java.io.File(path).writeText(text)
                eelParser.load(path, true)
                runOnUiThread { this@DlmsActivity.sendLocalBroadcast(Intent(Constants.ACTION_SERVICE_RELOAD_LIVEPROG)) }
                true
            } catch (ex: Exception) {
                Timber.e(ex, "DLMS writeScript failed")
                false
            }
        }

        @JavascriptInterface
        fun loadStore(key: String): String =
            getSharedPreferences("dlms_ui", android.content.Context.MODE_PRIVATE).getString("store_$key", "") ?: ""

        @JavascriptInterface
        fun saveStore(key: String, json: String) {
            getSharedPreferences("dlms_ui", android.content.Context.MODE_PRIVATE).edit().putString("store_$key", json).apply()
        }

        @JavascriptInterface
        fun exportFile(name: String, content: String) {
            runOnUiThread {
                exportText = content
                try {
                    exportLauncher.launch(
                        Intent(Intent.ACTION_CREATE_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("application/json")
                            .putExtra(Intent.EXTRA_TITLE, name)
                    )
                } catch (ex: Exception) {
                    Timber.e(ex, "DLMS export picker failed")
                    notifyJs("dlmsMsg", "Pemilih file tidak tersedia")
                }
            }
        }

        @JavascriptInterface
        fun importFile() {
            runOnUiThread {
                try {
                    importLauncher.launch(
                        Intent(Intent.ACTION_OPEN_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("*/*")
                    )
                } catch (ex: Exception) {
                    Timber.e(ex, "DLMS import picker failed")
                    notifyJs("dlmsMsg", "Pemilih file tidak tersedia")
                }
            }
        }

        @JavascriptInterface
        fun openStandard() {
            runOnUiThread {
                startActivity(
                    Intent(this@DlmsActivity, LiveprogParamsActivity::class.java)
                        .putExtra(LiveprogParamsActivity.EXTRA_TARGET_FILE, path)
                )
            }
        }
    }
}
