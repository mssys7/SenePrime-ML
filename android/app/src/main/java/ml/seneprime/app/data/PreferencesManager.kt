package ml.seneprime.app.data

import android.content.Context
import ml.seneprime.app.model.CurrencyCode
import ml.seneprime.app.model.LanguageCode
import ml.seneprime.app.model.ThemePreference

class PreferencesManager(context: Context) {
    private val prefs = context.getSharedPreferences("seneprime_ml_prefs", Context.MODE_PRIVATE)

    fun getLanguage(): LanguageCode {
        val raw = prefs.getString("language", LanguageCode.FR.code)
        return if (raw == LanguageCode.EN.code) LanguageCode.EN else LanguageCode.FR
    }

    fun setLanguage(language: LanguageCode) {
        prefs.edit().putString("language", language.code).apply()
    }

    fun getThemePreference(): ThemePreference {
        val raw = prefs.getString("theme_pref", ThemePreference.SYSTEM.name)
        return runCatching { ThemePreference.valueOf(raw ?: ThemePreference.SYSTEM.name) }
            .getOrDefault(ThemePreference.SYSTEM)
    }

    fun setThemePreference(pref: ThemePreference) {
        prefs.edit().putString("theme_pref", pref.name).apply()
    }

    fun getCurrency(): CurrencyCode {
        val raw = prefs.getString("currency", CurrencyCode.XOF.code)
        return CurrencyCode.entries.firstOrNull { it.code == raw } ?: CurrencyCode.XOF
    }

    fun setCurrency(currency: CurrencyCode) {
        prefs.edit().putString("currency", currency.code).apply()
    }
}
