package ml.seneprime.app.model

import kotlinx.serialization.Serializable

enum class AppTab {
    CONCEPT,
    DISCOVER,
    DIASPORA,
    SECONDARY,
    TAKAFUL,
    TONTINE,
    SHOP,
    PORTFOLIO,
    MAP,
    CHAT,
    PROFILE,
    COMPLIANCE,
    ADMIN
}

enum class CurrencyCode(val code: String, val symbol: String) {
    XOF("XOF", "FCFA"),
    EUR("EUR", "€"),
    USD("USD", "$")
}

enum class LanguageCode(val code: String, val label: String) {
    FR("fr", "FR"),
    EN("en", "EN")
}

enum class ThemePreference {
    SYSTEM,
    LIGHT,
    DARK
}

enum class PaymentMethod {
    ORANGE_MONEY,
    WAVE,
    MOOV,
    CARD_SEPA
}

enum class DeliveryMode {
    RETRAIT_BAMAKO,
    LIVRAISON_PROCHE
}

enum class AdminSubTab {
    OVERVIEW,
    PROJECTS,
    COMPLIANCE,
    NEW,
    USERS
}

@Serializable
data class GpsCoords(
    val lat: Double,
    val lng: Double
)

@Serializable
data class ManagerInfo(
    val name: String,
    val role: String,
    val phone: String,
    val email: String
)

@Serializable
data class Milestone(
    val title: String,
    val month: String,
    val completed: Boolean,
    val progressPhotoKey: String? = null
)

@Serializable
data class Project(
    val id: String,
    val name: String,
    val category: String,
    val location: String,
    val region: String,
    val totalCost: Long,
    val sharePrice: Long,
    val totalShares: Int,
    val fundedShares: Int,
    val expectedRoi: Double,
    val durationMonths: Int,
    val riskLevel: String,
    val status: String,
    val description: String,
    val imageKey: String,
    val gpsCoords: GpsCoords,
    val manager: ManagerInfo,
    val milestones: List<Milestone>,
    val investorCount: Int,
    val guaranteeType: String,
    val eligibleEntity: String
)

@Serializable
data class UserInvestment(
    val id: String,
    val projectId: String,
    val projectName: String,
    val shares: Int,
    val investedAmount: Long,
    val expectedReturn: Long,
    val date: String,
    val status: String
)

@Serializable
data class SecondaryListing(
    val id: String,
    val projectId: String? = null,
    val projectName: String,
    val shares: Int,
    val pricePerShare: Long,
    val sellerName: String,
    val region: String
)

@Serializable
data class ShopItem(
    val id: String,
    val name: String,
    val projectName: String,
    val price: Long,
    val unit: String,
    val imageKey: String,
    val available: Boolean = true
)

@Serializable
data class ShopOrder(
    val id: String,
    val itemId: String,
    val itemName: String,
    val quantity: Int,
    val unitPrice: Long,
    val totalAmount: Long,
    val deliveryMode: String,
    val date: String,
    val status: String
)

@Serializable
data class EmergencyContact(
    val name: String,
    val relation: String,
    val phone: String
)

@Serializable
data class TontineParticipant(
    val id: String,
    val name: String,
    val phone: String,
    val docId: String,
    val emergencyContact: EmergencyContact,
    val isVerified: Boolean = true,
    val cautionPaid: Boolean = true,
    val roleTurn: Int = 1
)

@Serializable
data class TontineCircle(
    val id: String,
    val name: String,
    val region: String,
    val monthlyContribution: Long,
    val totalMembers: Int,
    val currentTurn: Int,
    val targetIntrants: String,
    val status: String,
    val nextBeneficiary: String,
    val creatorName: String,
    val participants: List<TontineParticipant>
)

@Serializable
data class PlatformUser(
    val id: String,
    val name: String,
    val role: String,
    val email: String,
    val entity: String,
    val docNumber: String,
    val phone: String,
    val phoneVerified: Boolean,
    val phoneCountry: String,
    val phoneMethod: String,
    val status: String,
    val date: String
)

@Serializable
data class SubmittedApplication(
    val id: String,
    val name: String,
    val entity: String,
    val region: String,
    val cost: Long,
    val guarantee: String,
    val status: String,
    val date: String
)

data class TimelineStep(
    val title: String,
    val month: String
)

data class FeasibilityAnalysis(
    val marketDemand: String,
    val climaticRisk: String,
    val operationalTimeline: List<TimelineStep>,
    val financialViabilityScore: Int,
    val expertRecommendation: String
)

data class ParcelWeather(
    val temperature: Int,
    val condition: String,
    val conditionIcon: String,
    val humidity: Int,
    val rainfallMm: Int,
    val windKmH: Int,
    val solarRadiation: String,
    val soilMoisture: Int,
    val ndviScore: Double,
    val ndviStatus: String,
    val agriAdvice: String
)

data class TimelapsePhase(
    val id: String,
    val phaseTitle: String,
    val date: String,
    val photoKey: String,
    val droneAltitude: String,
    val agronomistNotes: String,
    val verified: Boolean
)

data class ParcelBoundary(
    val projectId: String,
    val projectName: String,
    val areaHectares: Int,
    val cadastralRef: String,
    val soilType: String,
    val irrigationSource: String,
    val coordinates: List<GpsCoords>,
    val weather: ParcelWeather,
    val timelapsePhases: List<TimelapsePhase>
)

data class CertificateData(
    val certificateNumber: String,
    val investorName: String,
    val investorDocId: String,
    val projectName: String,
    val projectRegion: String,
    val cadastralRef: String,
    val shares: Int,
    val amountXof: Long,
    val expectedReturnXof: Long,
    val roiPercent: Double,
    val date: String,
    val maturityDate: String,
    val guaranteeType: String,
    val managerName: String
)

data class ChatMessage(
    val role: String, // "user" or "model"
    val text: String
)

data class AudioTrack(
    val id: String,
    val title: String,
    val bambaraText: String,
    val frenchTranslation: String,
    val durationSec: Int
)

@Serializable
data class PersistedAppState(
    val projects: List<Project>,
    val investments: List<UserInvestment>,
    val secondaryListings: List<SecondaryListing>,
    val shopOrders: List<ShopOrder>,
    val tontineCircles: List<TontineCircle>,
    val takafulFundTotal: Long,
    val platformUsers: List<PlatformUser>,
    val submittedApplications: List<SubmittedApplication>,
    val userRole: String = "Investisseur",
    val userName: String = "Mamadou Coulibaly",
    val userEmail: String = "mamadou.c@invest.ml",
    val userPhone: String = "+33 6 12 34 56 78",
    val userEntity: String = "Particulier / Diaspora Paris",
    val userDocId: String = "CNI-ML-8941028",
    val userDocRccm: String = "MA-BKO-2024-A-412",
    val userApprovalStatus: String = "Vérifié & Approuvé",
    val emergencyName: String = "Fatoumata Coulibaly",
    val emergencyRelation: String = "Épouse / Conjoint(e)",
    val emergencyPhone: String = "+223 66 55 44 33",
    val userPhoneVerified: Boolean = true,
    val userPhoneCountry: String = "France (+33)",
    val userPhoneVerifiedMethod: String = "WhatsApp Business OTP"
)
