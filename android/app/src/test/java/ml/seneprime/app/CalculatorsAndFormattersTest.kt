package ml.seneprime.app

import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.CurrencyCode
import ml.seneprime.app.util.Calculators
import ml.seneprime.app.util.Formatters
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CalculatorsAndFormattersTest {

    @Test
    fun formatFCFA_formatsWholeNumbersWithSpaceSeparators() {
        assertEquals("0 FCFA", Formatters.formatFCFA(0L))
        assertEquals("15 000 FCFA", Formatters.formatFCFA(15_000L))
        assertEquals("1 850 000 FCFA", Formatters.formatFCFA(1_850_000L))
        assertEquals("-25 000 FCFA", Formatters.formatFCFA(-25_000L))
    }

    @Test
    fun formatAmount_convertsEurAndUsdCleanly() {
        val eur = Formatters.formatAmount(655_957L, CurrencyCode.EUR)
        assertTrue(eur.contains("1000") && eur.endsWith("€"))

        val usd = Formatters.formatAmount(600_000L, CurrencyCode.USD)
        assertTrue(usd.contains("1000") && usd.endsWith("$"))
    }

    @Test
    fun calculateExpectedReturn_computesExactProfitAndTotal() {
        val result = Calculators.calculateExpectedReturn(100_000L, 22.5)
        assertEquals(22_500L, result.profit)
        assertEquals(122_500L, result.totalReturn)
    }

    @Test
    fun validateMalianPhone_normalizesValidNumbersAndRejectsInvalid() {
        val (valid1, fmt1) = Calculators.validateMalianPhone("76123456")
        assertTrue(valid1)
        assertEquals("+223 76 12 34 56", fmt1)

        val (valid2, fmt2) = Calculators.validateMalianPhone("+223 65-43-21-09")
        assertTrue(valid2)
        assertEquals("+223 65 43 21 09", fmt2)

        val (invalid, _) = Calculators.validateMalianPhone("1234")
        assertFalse(invalid)
    }

    @Test
    fun clampPurchaseShares_respectsRemainingCapacity() {
        val project = SeedData.INITIAL_PROJECTS.first()
        val remaining = (project.totalShares - project.fundedShares).coerceAtLeast(0)
        assertEquals(remaining, Calculators.clampPurchaseShares(remaining + 500, project))
        if (remaining > 0) {
            assertEquals(1, Calculators.clampPurchaseShares(0, project))
        }
    }

    @Test
    fun listSharesOnSecondary_handlesPartialAndFullTransfer() {
        val inv = SeedData.INITIAL_INVESTMENTS.first()
        if (inv.shares > 1) {
            val (listing, updated, _) = Calculators.listSharesOnSecondary(
                investment = inv,
                sharesToSell = 1,
                askingPricePerShare = 26_000L,
                sellerName = "Test User",
                sellerRegion = "Bamako"
            )
            assertEquals(1, listing.shares)
            assertNotNull(updated)
            assertEquals(inv.shares - 1, updated?.shares)
        }

        val (_, fullRemoved, _) = Calculators.listSharesOnSecondary(
            investment = inv,
            sharesToSell = inv.shares + 10,
            askingPricePerShare = 26_000L,
            sellerName = "Test User",
            sellerRegion = "Bamako"
        )
        assertNull(fullRemoved)
    }
}
