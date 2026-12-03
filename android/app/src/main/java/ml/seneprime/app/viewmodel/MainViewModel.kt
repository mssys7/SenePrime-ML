package ml.seneprime.app.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import ml.seneprime.app.data.AppDatabase
import ml.seneprime.app.data.PreferencesManager
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.data.SenePrimeRepository
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.ChatMessage
import ml.seneprime.app.model.CurrencyCode
import ml.seneprime.app.model.FeasibilityAnalysis
import ml.seneprime.app.model.LanguageCode
import ml.seneprime.app.model.PersistedAppState
import ml.seneprime.app.model.PlatformUser
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.ShopItem
import ml.seneprime.app.model.ThemePreference
import ml.seneprime.app.model.TimelineStep
import ml.seneprime.app.model.TontineCircle
import ml.seneprime.app.model.UserInvestment
import ml.seneprime.app.util.Calculators
import ml.seneprime.app.util.Formatters
import ml.seneprime.app.util.GeminiApiClient
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.roundToLong

data class MainUiState(
    val activeTab: AppTab = AppTab.CONCEPT,
    val currency: CurrencyCode = CurrencyCode.XOF,
    val language: LanguageCode = LanguageCode.FR,
    val themePreference: ThemePreference = ThemePreference.SYSTEM,
    val persisted: PersistedAppState = SeedData.defaultPersistedState(),
    val isAdminUnlocked: Boolean = false,
    val selectedCategory: String = "Tous",
    val searchQuery: String = "",
    val focusedMapProjectId: String? = null,
    val detailProject: Project? = null,
    val investProject: Project? = null,
    val paymentProject: Project? = null,
    val paymentShares: Int = 1,
    val showPhoneOtpModal: Boolean = false,
    val feasibilityData: FeasibilityAnalysis? = null,
    val loadingFeasibility: Boolean = false,
    val chatProjectId: String = "proj-1",
    val chatMessages: List<ChatMessage> = listOf(
        ChatMessage(
            "model",
            "Bonjour ! Je suis Ousmane Diallo, Directeur Agro-Transformation pour le projet \"Hub de Transformation & Exportation de Mangues de Sikasso\". Comment puis-je vous accompagner aujourd'hui ?"
        )
    ),
    val chatLoading: Boolean = false,
    val takafulRoleTab: String = "investor",
    val takafulSimCapital: Long = 100_000L,
    val takafulFaqOpen: Int? = 0,
    val toastMessage: String? = null
) {
    val isUserEligibleForTontine: Boolean
        get() = persisted.userName.trim().length > 1 &&
            persisted.userPhone.trim().length > 6 &&
            persisted.userPhoneVerified &&
            persisted.userDocId.trim().length > 3 &&
            persisted.emergencyName.trim().length > 1 &&
            persisted.emergencyRelation.trim().length > 1 &&
            persisted.emergencyPhone.trim().length > 6 &&
            persisted.userApprovalStatus == "Vérifié & Approuvé"

    val chatProject: Project
        get() = persisted.projects.firstOrNull { it.id == chatProjectId }
            ?: persisted.projects.firstOrNull()
            ?: SeedData.INITIAL_PROJECTS.first()
}

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = PreferencesManager(application)
    private val repository = SenePrimeRepository(AppDatabase.getInstance(application))

    private val _uiState = MutableStateFlow(
        MainUiState(
            currency = prefs.getCurrency(),
            language = prefs.getLanguage(),
            themePreference = prefs.getThemePreference()
        )
    )
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch(Dispatchers.IO) {
            val restored = repository.loadState()
            if (restored != null) {
                _uiState.update { it.copy(persisted = restored) }
            } else {
                repository.saveState(_uiState.value.persisted)
            }
        }
    }

    private fun persistState(state: PersistedAppState) {
        viewModelScope.launch(Dispatchers.IO) {
            repository.saveState(state)
        }
    }

    private fun updatePersisted(transform: (PersistedAppState) -> PersistedAppState) {
        var latest: PersistedAppState? = null
        _uiState.update { curr ->
            val nextPersisted = transform(curr.persisted)
            latest = nextPersisted
            curr.copy(persisted = nextPersisted)
        }
        latest?.let { persistState(it) }
    }

    fun formatCurrency(amountInXof: Long): String =
        Formatters.formatAmount(amountInXof, _uiState.value.currency)

    fun setTab(tab: AppTab) {
        _uiState.update { it.copy(activeTab = tab) }
    }

    fun unlockAdmin(pin: String): Boolean {
        val ok = pin.trim() == "2026"
        if (ok) {
            _uiState.update { it.copy(isAdminUnlocked = true) }
            val msg = if (_uiState.value.language == LanguageCode.EN) {
                "OHADA Super Admin access unlocked."
            } else {
                "Accès Super Admin OHADA déverrouillé."
            }
            showToast(msg)
        } else {
            val msg = if (_uiState.value.language == LanguageCode.EN) {
                "Invalid PIN code (demo PIN: 2026)."
            } else {
                "Code PIN invalide (PIN démo : 2026)."
            }
            showToast(msg)
        }
        return ok
    }

    fun lockAdmin() {
        _uiState.update { it.copy(isAdminUnlocked = false) }
    }

    fun setCurrency(c: CurrencyCode) {
        prefs.setCurrency(c)
        _uiState.update { it.copy(currency = c) }
    }

    fun toggleLanguage() {
        val next = if (_uiState.value.language == LanguageCode.FR) LanguageCode.EN else LanguageCode.FR
        prefs.setLanguage(next)
        _uiState.update { it.copy(language = next) }
    }

    fun cycleThemePreference(darkCurrently: Boolean) {
        val next = if (darkCurrently) ThemePreference.LIGHT else ThemePreference.DARK
        prefs.setThemePreference(next)
        _uiState.update { it.copy(themePreference = next) }
    }

    fun setSearchQuery(q: String) {
        _uiState.update { it.copy(searchQuery = q) }
    }

    fun setSelectedCategory(cat: String) {
        _uiState.update { it.copy(selectedCategory = cat) }
    }

    fun showToast(msg: String) {
        _uiState.update { it.copy(toastMessage = msg) }
        viewModelScope.launch {
            delay(3500)
            _uiState.update { if (it.toastMessage == msg) it.copy(toastMessage = null) else it }
        }
    }

    fun clearToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }

    fun openProjectDetail(project: Project) {
        _uiState.update {
            it.copy(
                detailProject = project,
                loadingFeasibility = true,
                feasibilityData = null
            )
        }
        val isEn = _uiState.value.language == LanguageCode.EN
        viewModelScope.launch {
            val remote = GeminiApiClient.fetchFeasibility(project)
            val analysis = remote ?: if (isEn) {
                FeasibilityAnalysis(
                    marketDemand = "Strong WAEMU regional demand driven by Bamako wholesalers and agro-processing in ${project.region}. Pre-negotiated offtake agreements.",
                    climaticRisk = "Parcel monitored via satellite NDVI imagery and backed by collateral (${project.guaranteeType}) with inclusive Takaful weather coverage.",
                    operationalTimeline = project.milestones.take(3).map { TimelineStep(it.title, it.month) },
                    financialViabilityScore = min(96, (78 + project.expectedRoi * 0.6).roundToInt()),
                    expertRecommendation = "Structured ${project.durationMonths}-month campaign targeting +${project.expectedRoi}% yield under OHADA notary escrow."
                )
            } else {
                FeasibilityAnalysis(
                    marketDemand = "Forte demande sous-régionale (UEMOA) portée par les grossistes de Bamako et l'agro-transformation en ${project.region}. Contrats d'enlèvement pré-négociés.",
                    climaticRisk = "Parcelle monitorée par imagerie NDVI et encadrée sous garantie (${project.guaranteeType}) avec couverture Takaful incluse contre les aléas climatiques.",
                    operationalTimeline = project.milestones.take(3).map { TimelineStep(it.title, it.month) },
                    financialViabilityScore = min(96, (78 + project.expectedRoi * 0.6).roundToInt()),
                    expertRecommendation = "Campagne structurée sur ${project.durationMonths} mois offrant un rendement cible de +${project.expectedRoi}% sous séquestre notarié OHADA."
                )
            }
            _uiState.update { it.copy(feasibilityData = analysis, loadingFeasibility = false) }
        }
    }

    fun closeProjectDetail() {
        _uiState.update { it.copy(detailProject = null) }
    }

    fun openInvestModal(project: Project) {
        if (project.fundedShares >= project.totalShares) return
        _uiState.update { it.copy(investProject = project) }
    }

    fun simulateInvest(projectId: String, shares: Int) {
        val target = _uiState.value.persisted.projects.firstOrNull { it.id == projectId }
        if (target == null) {
            setTab(AppTab.DISCOVER)
            return
        }
        if (target.fundedShares >= target.totalShares) {
            locateProjectOnMap(target.id)
            return
        }
        _uiState.update { it.copy(investProject = target, paymentShares = Calculators.clampPurchaseShares(shares, target)) }
    }

    fun closeInvestModal() {
        _uiState.update { it.copy(investProject = null) }
    }

    fun proceedToPayment(project: Project, shares: Int) {
        val safeShares = Calculators.clampPurchaseShares(shares, project)
        if (safeShares <= 0) return
        _uiState.update {
            it.copy(
                investProject = null,
                paymentProject = project,
                paymentShares = safeShares
            )
        }
    }

    fun closePaymentModal() {
        _uiState.update { it.copy(paymentProject = null) }
    }

    fun recordPaymentSuccess(projectId: String, shares: Int, amount: Long) {
        val proj = _uiState.value.persisted.projects.firstOrNull { it.id == projectId } ?: return
        val profit = (amount * (proj.expectedRoi / 100.0)).roundToLong()
        val newInv = UserInvestment(
            id = "inv-${System.currentTimeMillis()}",
            projectId = proj.id,
            projectName = proj.name,
            shares = shares,
            investedAmount = amount,
            expectedReturn = amount + profit,
            date = Calculators.todayIsoDate(),
            status = "Actif (Financement Sécurisé)"
        )
        updatePersisted { curr ->
            val updatedProjects = curr.projects.map { p ->
                if (p.id != projectId) p else {
                    val nextFunded = min(p.totalShares, p.fundedShares + shares)
                    p.copy(
                        fundedShares = nextFunded,
                        status = if (nextFunded >= p.totalShares) "En Cours" else p.status,
                        investorCount = p.investorCount + 1
                    )
                }
            }
            curr.copy(projects = updatedProjects, investments = listOf(newInv) + curr.investments)
        }
    }

    fun updateMilestonePhoto(projectId: String, milestoneIdx: Int, photoKey: String) {
        var refreshedProject: Project? = null
        updatePersisted { curr ->
            val nextProjects = curr.projects.map { p ->
                if (p.id != projectId) p else {
                    val nextMilestones = p.milestones.mapIndexed { idx, m ->
                        if (idx == milestoneIdx) m.copy(progressPhotoKey = photoKey, completed = true) else m
                    }
                    p.copy(milestones = nextMilestones).also { refreshedProject = it }
                }
            }
            curr.copy(projects = nextProjects)
        }
        if (refreshedProject != null) {
            _uiState.update { it.copy(detailProject = refreshedProject) }
            showToast("Photo et validation du jalon enregistrées avec succès !")
        }
    }

    fun locateProjectOnMap(projectId: String) {
        _uiState.update { it.copy(focusedMapProjectId = projectId, activeTab = AppTab.MAP) }
    }

    fun buySecondaryListing(listingId: String) {
        val curr = _uiState.value.persisted
        val target = curr.secondaryListings.firstOrNull { it.id == listingId } ?: return
        val newInv = Calculators.buildInvestmentFromSecondary(target, curr.projects)
        updatePersisted { state ->
            state.copy(
                secondaryListings = state.secondaryListings.filterNot { it.id == listingId },
                investments = listOf(newInv) + state.investments
            )
        }
        showToast("Achat confirmé de ${target.shares} part(s) transférées sous séquestre.")
    }

    fun sellSharesOnSecondary(investmentId: String, sharesToSell: Int, askingPrice: Long) {
        val curr = _uiState.value.persisted
        val targetInv = curr.investments.firstOrNull { it.id == investmentId } ?: return
        val countryPart = curr.userPhoneCountry.substringBefore(" ")
        val sellerLabel = "${curr.userName} ($countryPart)"
        val (listing, updatedInv, _) = Calculators.listSharesOnSecondary(
            targetInv,
            sharesToSell,
            askingPrice,
            sellerLabel,
            curr.userEntity
        )
        updatePersisted { state ->
            val nextInvestments = if (updatedInv == null) {
                state.investments.filterNot { it.id == investmentId }
            } else {
                state.investments.map { if (it.id == investmentId) updatedInv else it }
            }
            state.copy(
                investments = nextInvestments,
                secondaryListings = listOf(listing) + state.secondaryListings
            )
        }
        showToast("Votre offre de cession (${listing.shares} part(s)) est publiée.")
    }

    fun placeShopOrder(item: ShopItem, quantity: Int, deliveryMode: String) {
        val order = Calculators.createShopOrder(item, quantity, deliveryMode)
        updatePersisted { it.copy(shopOrders = listOf(order) + it.shopOrders) }
        showToast("Pré-commande enregistrée : ${order.quantity} × ${order.itemName}")
    }

    fun contributeTakaful(amount: Long) {
        if (amount <= 0) return
        updatePersisted { it.copy(takafulFundTotal = it.takafulFundTotal + amount) }
        showToast("Contribution Tabarru' de ${formatCurrency(amount)} ajoutée au Fonds Takaful.")
    }

    fun setTakafulRoleTab(tab: String) {
        _uiState.update { it.copy(takafulRoleTab = tab) }
    }

    fun setTakafulSimCapital(cap: Long) {
        _uiState.update { it.copy(takafulSimCapital = cap) }
    }

    fun toggleTakafulFaq(idx: Int) {
        _uiState.update { it.copy(takafulFaqOpen = if (it.takafulFaqOpen == idx) null else idx) }
    }

    fun updateTontineCircles(circles: List<TontineCircle>) {
        updatePersisted { it.copy(tontineCircles = circles) }
    }

    fun selectChatProject(project: Project) {
        _uiState.update {
            it.copy(
                chatProjectId = project.id,
                chatMessages = listOf(
                    ChatMessage(
                        "model",
                        "Bonjour ! Vous parlez maintenant avec ${project.manager.name} (${project.manager.role}) pour \"${project.name}\" à ${project.region}. Posez vos questions sur l'exploitation ou les garanties."
                    )
                )
            )
        }
    }

    fun sendChatMessage(text: String) {
        val clean = text.trim()
        if (clean.isEmpty() || _uiState.value.chatLoading) return
        val proj = _uiState.value.chatProject
        val priorHistory = _uiState.value.chatMessages
        val withUser = priorHistory + ChatMessage("user", clean)
        val isEn = _uiState.value.language == LanguageCode.EN
        _uiState.update { it.copy(chatMessages = withUser, chatLoading = true) }

        viewModelScope.launch {
            val remoteReply = GeminiApiClient.sendChat(proj, clean, priorHistory)
            val reply = remoteReply ?: if (isEn) {
                when {
                    "guarantee" in clean.lowercase() || "ohada" in clean.lowercase() ->
                        "This campaign carries strong OHADA protection: ${proj.guaranteeType}. Contributions remain held in notary escrow in Bamako until each milestone is verified."
                    "milestone" in clean.lowercase() || "harvest" in clean.lowercase() || "payout" in clean.lowercase() ->
                        "The campaign spans ${proj.durationMonths} months with a +${proj.expectedRoi}% target ROI. Every field milestone is verified on-site with GPS-stamped photos."
                    "takaful" in clean.lowercase() || "halal" in clean.lowercase() || "sharia" in clean.lowercase() ->
                        "100% Sharia-compliant (zero Riba). The mutual Takaful (Tabarru') reserve protects both farmers and investors against major climate shocks."
                    else ->
                        "Thank you for reaching out regarding \"${proj.name}\". I am actively supervising field operations in ${proj.region} (${proj.location}) under ${proj.guaranteeType}. Milestones are on schedule."
                }
            } else {
                when {
                    "garantie" in clean.lowercase() || "ohada" in clean.lowercase() ->
                        "Ce projet dispose d'une protection forte : ${proj.guaranteeType}. Les apports restent cantonnés sur le compte séquestre notarié à Bamako jusqu'à validation de chaque jalon."
                    "jalon" in clean.lowercase() || "versement" in clean.lowercase() || "quand" in clean.lowercase() ->
                        "La campagne s'étend sur ${proj.durationMonths} mois avec un rendement visé de +${proj.expectedRoi}%. Le prochain jalon agronomique est suivi sur site et visible en photos."
                    "takaful" in clean.lowercase() || "halal" in clean.lowercase() || "charia" in clean.lowercase() ->
                        "100% conforme à la finance islamique (sans Riba). Une réserve mutualiste Takaful (Tabarru') protège exploitants et investisseurs contre les aléas climatiques majeurs."
                    else ->
                        "Merci pour votre message concernant \"${proj.name}\". Je supervise actuellement les opérations sur place en ${proj.region} (${proj.location}) sous garantie (${proj.guaranteeType}). Les jalons progressent conformément au calendrier."
                }
            }
            _uiState.update { curr ->
                curr.copy(
                    chatMessages = curr.chatMessages + ChatMessage("model", reply),
                    chatLoading = false
                )
            }
        }
    }

    fun openPhoneOtpModal() {
        _uiState.update { it.copy(showPhoneOtpModal = true) }
    }

    fun closePhoneOtpModal() {
        _uiState.update { it.copy(showPhoneOtpModal = false) }
    }

    fun onPhoneOtpVerified(fullNumber: String, countryLabel: String, methodLabel: String) {
        updatePersisted { curr ->
            val updatedUsers = curr.platformUsers.map { u ->
                if (u.id == "usr-1") u.copy(phone = fullNumber, phoneCountry = countryLabel, phoneVerified = true, phoneMethod = methodLabel) else u
            }
            curr.copy(
                userPhone = fullNumber,
                userPhoneCountry = countryLabel,
                userPhoneVerified = true,
                userPhoneVerifiedMethod = methodLabel,
                platformUsers = updatedUsers
            )
        }
        showToast("Numéro $fullNumber certifié avec succès !")
    }

    fun updateProfileFields(
        role: String? = null,
        name: String? = null,
        email: String? = null,
        phone: String? = null,
        phoneVerified: Boolean? = null,
        entity: String? = null,
        docId: String? = null,
        docRccm: String? = null,
        emergencyName: String? = null,
        emergencyRelation: String? = null,
        emergencyPhone: String? = null
    ) {
        updatePersisted { curr ->
            curr.copy(
                userRole = role ?: curr.userRole,
                userName = name ?: curr.userName,
                userEmail = email ?: curr.userEmail,
                userPhone = phone ?: curr.userPhone,
                userPhoneVerified = phoneVerified ?: curr.userPhoneVerified,
                userEntity = entity ?: curr.userEntity,
                userDocId = docId ?: curr.userDocId,
                userDocRccm = docRccm ?: curr.userDocRccm,
                emergencyName = emergencyName ?: curr.emergencyName,
                emergencyRelation = emergencyRelation ?: curr.emergencyRelation,
                emergencyPhone = emergencyPhone ?: curr.emergencyPhone
            )
        }
    }

    fun submitProfileForKyc() {
        val today = Calculators.todayIsoDate()
        updatePersisted { curr ->
            val exists = curr.platformUsers.any { it.id == "usr-1" }
            val nextUsers = if (exists) {
                curr.platformUsers.map { u ->
                    if (u.id == "usr-1") u.copy(
                        name = curr.userName,
                        role = curr.userRole,
                        email = curr.userEmail,
                        entity = curr.userEntity,
                        docNumber = curr.userDocId,
                        phone = curr.userPhone,
                        phoneVerified = curr.userPhoneVerified,
                        phoneCountry = curr.userPhoneCountry,
                        phoneMethod = curr.userPhoneVerifiedMethod,
                        status = "En attente de vérification",
                        date = today
                    ) else u
                }
            } else {
                listOf(
                    PlatformUser(
                        id = "usr-1",
                        name = curr.userName,
                        role = curr.userRole,
                        email = curr.userEmail,
                        entity = curr.userEntity,
                        docNumber = curr.userDocId,
                        phone = curr.userPhone,
                        phoneVerified = curr.userPhoneVerified,
                        phoneCountry = curr.userPhoneCountry,
                        phoneMethod = curr.userPhoneVerifiedMethod,
                        status = "En attente de vérification",
                        date = today
                    )
                ) + curr.platformUsers
            }
            curr.copy(userApprovalStatus = "En attente de vérification", platformUsers = nextUsers)
        }
        showToast("Profil synchronisé avec le dossier d'audit Super Admin !")
    }

    fun verifyUserPhoneFromAdmin(userId: String) {
        updatePersisted { curr ->
            val updatedUsers = curr.platformUsers.map { u ->
                if (u.id == userId) u.copy(phoneVerified = true, phoneMethod = "WhatsApp OTP Certifié") else u
            }
            if (userId == "usr-1") {
                curr.copy(platformUsers = updatedUsers, userPhoneVerified = true, userPhoneVerifiedMethod = "WhatsApp OTP Certifié")
            } else {
                curr.copy(platformUsers = updatedUsers)
            }
        }
    }

    fun approveUserFromAdmin(userId: String) {
        updatePersisted { curr ->
            val updatedUsers = curr.platformUsers.map { u ->
                if (u.id == userId) u.copy(
                    status = "Vérifié & Approuvé",
                    phoneVerified = true,
                    phoneMethod = if (u.phoneVerified) u.phoneMethod else "WhatsApp OTP Certifié"
                ) else u
            }
            if (userId == "usr-1") {
                curr.copy(platformUsers = updatedUsers, userApprovalStatus = "Vérifié & Approuvé", userPhoneVerified = true)
            } else {
                curr.copy(platformUsers = updatedUsers)
            }
        }
    }

    fun approveApplication(appId: String) {
        updatePersisted { curr ->
            curr.copy(
                submittedApplications = curr.submittedApplications.map { a ->
                    if (a.id == appId) a.copy(status = "Conforme & Validé") else a
                }
            )
        }
    }

    fun addProjectFromAdmin(project: Project) {
        updatePersisted { curr ->
            curr.copy(projects = listOf(project) + curr.projects)
        }
    }

    fun resetDemoData() {
        val fresh = SeedData.defaultPersistedState()
        _uiState.update {
            it.copy(
                currency = CurrencyCode.XOF,
                persisted = fresh,
                chatProjectId = fresh.projects.first().id,
                chatMessages = listOf(
                    ChatMessage(
                        "model",
                        "Bonjour ! Je suis ${fresh.projects.first().manager.name}, ${fresh.projects.first().manager.role}. Comment puis-je vous accompagner aujourd'hui ?"
                    )
                )
            )
        }
        prefs.setCurrency(CurrencyCode.XOF)
        viewModelScope.launch(Dispatchers.IO) {
            repository.resetAndSave(fresh)
        }
        val msg = if (_uiState.value.language == LanguageCode.EN) {
            "Demo data reset successfully."
        } else {
            "Données de démonstration réinitialisées avec succès."
        }
        showToast(msg)
    }
}
