package ml.seneprime.app

import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.LanguageCode
import ml.seneprime.app.util.AppStrings
import ml.seneprime.app.util.trLang
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AppStringsAndModelsTest {

    @Test
    fun appStrings_returnsDistinctFrenchAndEnglishDictionaries() {
        val fr = AppStrings.of(LanguageCode.FR)
        val en = AppStrings.of(LanguageCode.EN)

        assertFalse(fr.heroTitle == en.heroTitle)
        assertTrue(fr.heroTitle.contains("Malienne"))
        assertTrue(en.heroTitle.contains("Malian"))
        assertEquals("Projets", AppStrings.tabLabel(AppTab.DISCOVER, LanguageCode.FR).substringAfter(" "))
        assertEquals("Projects", AppStrings.tabLabel(AppTab.DISCOVER, LanguageCode.EN).substringAfter(" "))
        assertEquals("Bonjour", trLang(LanguageCode.FR, "Bonjour", "Hello"))
        assertEquals("Hello", trLang(LanguageCode.EN, "Bonjour", "Hello"))
    }

    @Test
    fun seedData_hasValidMaliCoordinatesAndNonEmptyCollections() {
        val state = SeedData.defaultPersistedState()
        assertTrue(state.projects.size >= 5)
        assertTrue(state.investments.isNotEmpty())
        assertTrue(state.tontineCircles.isNotEmpty())
        state.projects.forEach { proj ->
            // All seeded parcels must sit strictly inside Mali geographical bounds
            assertTrue("${proj.id} lat out of bounds", proj.gpsCoords.lat in 10.0..25.0)
            assertTrue("${proj.id} lng out of bounds", proj.gpsCoords.lng in -12.5..4.5)
            assertTrue("${proj.id} sharePrice must be positive", proj.sharePrice > 0)
        }
    }
}
