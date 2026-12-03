package ml.seneprime.app.util

import androidx.annotation.DrawableRes
import ml.seneprime.app.R
import ml.seneprime.app.model.CurrencyCode
import ml.seneprime.app.model.GpsCoords
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.SecondaryListing
import ml.seneprime.app.model.ShopItem
import ml.seneprime.app.model.ShopOrder
import ml.seneprime.app.model.UserInvestment
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToLong
import kotlin.math.sqrt

object Formatters {
    private const val RATE_EUR = 1.0 / 655.957
    private const val RATE_USD = 1.0 / 600.0

    fun formatFCFA(n: Long): String {
        val sign = if (n < 0) "-" else ""
        val digits = kotlin.math.abs(n).toString()
        val sb = StringBuilder()
        var count = 0
        for (i in digits.length - 1 downTo 0) {
            sb.append(digits[i])
            count++
            if (count % 3 == 0 && i != 0) {
                sb.append(' ')
            }
        }
        return "$sign${sb.reverse()} FCFA"
    }

    fun formatAmount(amountInXof: Long, currency: CurrencyCode = CurrencyCode.XOF): String {
        return when (currency) {
            CurrencyCode.XOF -> formatFCFA(amountInXof)
            CurrencyCode.EUR -> {
                val eur = amountInXof * RATE_EUR
                String.format(java.util.Locale.FRANCE, "%.2f €", eur)
            }
            CurrencyCode.USD -> {
                val usd = amountInXof * RATE_USD
                String.format(java.util.Locale.FRANCE, "%.2f $", usd)
            }
        }
    }

    fun resolveDrawable(key: String?): Int {
        return when (key) {
            "sikasso_mango" -> R.drawable.img_sikasso_mango
            "office_niger_rice" -> R.drawable.img_office_niger_rice
            "kati_poultry" -> R.drawable.img_kati_poultry
            "mopti_fish" -> R.drawable.img_mopti_fish
            "koutiala_shea" -> R.drawable.img_koutiala_shea
            "logo" -> R.drawable.logo_seneprime
            else -> R.drawable.img_sikasso_mango
        }
    }

    @DrawableRes
    fun milestoneLabelForKey(key: String): String = when (key) {
        "sikasso_mango" -> "Photo Étape Sikasso (Mangues)"
        "office_niger_rice" -> "Photo Étape Ségou (Office du Niger)"
        "kati_poultry" -> "Photo Étape Kati (Aviculture)"
        "mopti_fish" -> "Photo Étape Mopti (Pisciculture)"
        "koutiala_shea" -> "Photo Étape Koutiala (Karité)"
        else -> "Photo Terrain"
    }
}

data class ExpectedReturn(val profit: Long, val totalReturn: Long)

data class ImpactMetrics(
    val hectaresFinanced: Double,
    val ruralJobsCreated: Int,
    val metricTonsProduced: Double,
    val co2SavedKg: Long
)

data class DiasporaSavings(
    val traditionalFeesXof: Long,
    val netSavedEur: String
)

data class RegionWeather(
    val temp: Int,
    val condition: String,
    val season: String,
    val humidity: Int
)

object Calculators {
    fun calculateExpectedReturn(investedAmount: Long, expectedRoiPercent: Double): ExpectedReturn {
        val profit = (investedAmount * (expectedRoiPercent / 100.0)).roundToLong()
        return ExpectedReturn(profit = profit, totalReturn = investedAmount + profit)
    }

    fun calculateImpactMetrics(totalInvestedXof: Long): ImpactMetrics {
        val safeInvested = max(0L, totalInvestedXof)
        val ha = max(0.1, ((safeInvested / 400000.0) * 100).roundToLong() / 100.0)
        val jobs = max(1, (safeInvested / 150000L).toInt())
        val tons = max(0.2, (((safeInvested / 500000.0) * 1.8) * 10).roundToLong() / 10.0)
        val co2 = max(25L, ((safeInvested / 100000.0) * 120).roundToLong())
        return ImpactMetrics(ha, jobs, tons, co2)
    }

    fun calculateDiasporaSavings(amountInXof: Long): DiasporaSavings {
        val feesXof = (amountInXof * 0.085).roundToLong()
        val eur = feesXof / 655.957
        return DiasporaSavings(feesXof, String.format(java.util.Locale.FRANCE, "%.2f", eur))
    }

    fun validateMalianPhone(input: String): Pair<Boolean, String> {
        val cleaned = input.replace("\\s+".toRegex(), "").replace("-", "")
        val regex = Regex("^(?:\\+223|223)?([5-9][0-9]{7})$")
        val match = regex.matchEntire(cleaned) ?: return false to input
        val num = match.groupValues[1]
        val formatted = "+223 ${num.substring(0, 2)} ${num.substring(2, 4)} ${num.substring(4, 6)} ${num.substring(6, 8)}"
        return true to formatted
    }

    fun generateParcelPolygon(centerLat: Double, centerLng: Double, sizeHectares: Int = 80): List<GpsCoords> {
        val sideMeters = sqrt(sizeHectares * 10000.0)
        val dLat = (sideMeters / 111000.0) / 2.0
        val dLng = (sideMeters / (111000.0 * cos(Math.toRadians(centerLat)))) / 2.0
        return listOf(
            GpsCoords(centerLat - dLat * 0.85, centerLng - dLng * 0.95),
            GpsCoords(centerLat + dLat * 0.95, centerLng - dLng * 0.75),
            GpsCoords(centerLat + dLat * 1.05, centerLng + dLng * 0.85),
            GpsCoords(centerLat - dLat * 0.75, centerLng + dLng * 1.05)
        )
    }

    fun getRegionWeather(region: String): RegionWeather {
        val r = region.lowercase()
        return when {
            "sikasso" in r -> RegionWeather(31, "Ensoleillé & Climat Humide", "Période optimale", 62)
            "ségou" in r || "niono" in r || "office du niger" in r ->
                RegionWeather(33, "Chaleur Douce & Canaux Irrigués", "Irrigation continue", 48)
            "mopti" in r -> RegionWeather(34, "Climat Sahélien & Pâturages", "Saison sèche favorable", 40)
            "koulikoro" in r || "kati" in r ->
                RegionWeather(32, "Climat Soudano-Sahélien", "Activité maraîchère active", 55)
            else -> RegionWeather(32, "Climat Tropical Sahélien", "Cycle régulier", 50)
        }
    }

    fun clampPurchaseShares(requestedShares: Int, project: Project): Int {
        val remaining = max(0, project.totalShares - project.fundedShares)
        if (remaining == 0) return 0
        return max(1, min(remaining, requestedShares))
    }

    fun todayIsoDate(): String {
        val sdf = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US)
        return sdf.format(java.util.Date())
    }

    fun addMonthsToIso(isoDate: String, monthsToAdd: Int): String {
        return try {
            val sdf = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US)
            val cal = java.util.Calendar.getInstance()
            cal.time = sdf.parse(isoDate) ?: java.util.Date()
            cal.add(java.util.Calendar.MONTH, monthsToAdd)
            sdf.format(cal.time)
        } catch (_: Exception) {
            isoDate
        }
    }

    fun createShopOrder(item: ShopItem, quantity: Int, deliveryMode: String): ShopOrder {
        val safeQty = max(1, min(25, quantity))
        return ShopOrder(
            id = "cmd-${System.currentTimeMillis()}",
            itemId = item.id,
            itemName = item.name,
            quantity = safeQty,
            unitPrice = item.price,
            totalAmount = safeQty * item.price,
            deliveryMode = deliveryMode,
            date = todayIsoDate(),
            status = "Confirmée (Séquestre)"
        )
    }

    fun buildInvestmentFromSecondary(
        listing: SecondaryListing,
        projects: List<Project>
    ): UserInvestment {
        val match = projects.firstOrNull { it.id == listing.projectId || it.name == listing.projectName }
        val amount = listing.shares * listing.pricePerShare
        val roi = match?.expectedRoi ?: 20.0
        val expectedReturn = (amount * (1.0 + roi / 100.0)).roundToLong()
        return UserInvestment(
            id = "inv-sec-${System.currentTimeMillis()}",
            projectId = match?.id ?: listing.projectId ?: "sec-${listing.id}",
            projectName = listing.projectName,
            shares = listing.shares,
            investedAmount = amount,
            expectedReturn = expectedReturn,
            date = todayIsoDate(),
            status = "Acquis (Marché Secondaire ✓)"
        )
    }

    fun listSharesOnSecondary(
        investment: UserInvestment,
        sharesToSell: Int,
        askingPricePerShare: Long,
        sellerName: String,
        sellerRegion: String
    ): Triple<SecondaryListing, UserInvestment?, Long> {
        val safeShares = max(1, min(investment.shares, sharesToSell))
        val safePrice = max(1000L, askingPricePerShare)
        val listing = SecondaryListing(
            id = "sec-${System.currentTimeMillis()}",
            projectId = investment.projectId,
            projectName = investment.projectName,
            shares = safeShares,
            pricePerShare = safePrice,
            sellerName = sellerName,
            region = sellerRegion
        )
        val remaining = investment.shares - safeShares
        val updatedInv = if (remaining <= 0) {
            null
        } else {
            val ratio = remaining.toDouble() / investment.shares.toDouble()
            investment.copy(
                shares = remaining,
                investedAmount = (investment.investedAmount * ratio).roundToLong(),
                expectedReturn = (investment.expectedReturn * ratio).roundToLong()
            )
        }
        return Triple(listing, updatedInv, safePrice)
    }
}
