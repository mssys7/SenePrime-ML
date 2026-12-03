package ml.seneprime.app.util

import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.LanguageCode

val LocalLanguageCode = staticCompositionLocalOf { LanguageCode.FR }

@Composable
fun tr(fr: String, en: String): String =
    if (LocalLanguageCode.current == LanguageCode.EN) en else fr

fun trLang(lang: LanguageCode, fr: String, en: String): String =
    if (lang == LanguageCode.EN) en else fr

object AppStrings {
    data class Dict(
        val escrowBanner: String,
        val tagline: String,
        val back: String,
        val profile: String,
        val admin: String,
        val invest: String,
        val close: String,
        val cancel: String,
        val save: String,
        val searchPlaceholder: String,
        val noResults: String,
        val tryOtherFilter: String,
        val lightMode: String,
        val darkMode: String,
        val systemMode: String,
        val heroBadge: String,
        val heroTitle: String,
        val heroDesc: String,
        val tileProjects: String,
        val tileProjectsSub: String,
        val tileTakaful: String,
        val tileTakafulSub: String,
        val tileSecondary: String,
        val tileSecondarySub: String,
        val tileTontine: String,
        val tileTontineSub: String,
        val diasporaCardTag: String,
        val diasporaCardTitle: String,
        val diasporaCardDesc: String,
        val selectCurrency: String,
        val exploreDiaspora: String,
        val governanceOhada: String,
        val kpiProjects: String,
        val kpiSharia: String,
        val kpiDiaspora: String,
        val kpiEscrow: String,
        val legalFooter: String,
        val offlineReady: String,
        val detailsAndPhotos: String,
        val funded100: String,
        val locateOnMaps: String
    )

    private val fr = Dict(
        escrowBanner = "Fonds sécurisés sous séquestre notarié (UEMOA) · Takaful & Tontine Halal",
        tagline = "Agro-Investissement",
        back = "Retour",
        profile = "Mon Profil",
        admin = "Admin",
        invest = "Investir",
        close = "Fermer",
        cancel = "Annuler",
        save = "Enregistrer",
        searchPlaceholder = "Rechercher par filière, région...",
        noResults = "Aucun projet ne correspond à votre recherche.",
        tryOtherFilter = "Essayez une autre région ou réinitialisez les filtres.",
        lightMode = "Clair",
        darkMode = "Sombre",
        systemMode = "Système",
        heroBadge = "SenePrime ML · Écosystème d'Agro-Investissement au Mali",
        heroTitle = "Investissez dans l'Agriculture & l'Agro-Industrie Malienne",
        heroDesc = "Financement participatif sécurisé sous séquestre notarié. Accédez aux campagnes agricoles à fort rendement (Sikasso, Office du Niger, Kati, Mopti) avec traçabilité par étapes et garanties réelles.",
        tileProjects = "Accéder aux Projets",
        tileProjectsSub = "+18% à +27% ROI · Notarié",
        tileTakaful = "Assurance Takaful",
        tileTakafulSub = "Solidarité mutuelle",
        tileSecondary = "Marché Secondaire",
        tileSecondarySub = "Revente de parts",
        tileTontine = "Tontine Halal",
        tileTontineSub = "Achat groupé d'intrants",
        diasporaCardTag = "Mode Diaspora",
        diasporaCardTitle = "Investissez depuis l'Étranger",
        diasporaCardDesc = "Convertissez vos devises en temps réel, gérez vos parts à distance et suivez chaque jalon agricole au Mali via des alertes dédiées.",
        selectCurrency = "Sélectionnez votre devise :",
        exploreDiaspora = "Explorer l'Espace Diaspora",
        governanceOhada = "Gouvernance OHADA & Séquestre",
        kpiProjects = "Projets Actifs",
        kpiSharia = "Conforme Charia (Takaful)",
        kpiDiaspora = "Support Diaspora",
        kpiEscrow = "Séquestre Notarié",
        legalFooter = "Guide Juridique OHADA, Séquestre & Conformité Charia",
        offlineReady = "Mode Hors-Ligne Actif (Données Room)",
        detailsAndPhotos = "Détails & Photos",
        funded100 = "Clôturé (100%)",
        locateOnMaps = "Localiser la parcelle sur Carte GPS"
    )

    private val en = Dict(
        escrowBanner = "Funds secured under notary escrow (WAEMU) · 100% Halal Takaful & Tontine",
        tagline = "Agri-Investment",
        back = "Back",
        profile = "My Profile",
        admin = "Admin",
        invest = "Invest",
        close = "Close",
        cancel = "Cancel",
        save = "Save",
        searchPlaceholder = "Search by crop, region...",
        noResults = "No campaigns match your search.",
        tryOtherFilter = "Try another region or reset the category filters.",
        lightMode = "Light",
        darkMode = "Dark",
        systemMode = "System",
        heroBadge = "SenePrime ML · Mali Agri-Investment Ecosystem",
        heroTitle = "Invest in Malian Agriculture & Agro-Industry",
        heroDesc = "Crowdfunding secured under OHADA notary escrow. Access high-yield farming campaigns (Sikasso, Office du Niger, Kati, Mopti) with GPS traceability and collateral guarantees.",
        tileProjects = "Browse Projects",
        tileProjectsSub = "+18% to +27% ROI · Notary",
        tileTakaful = "Takaful Insurance",
        tileTakafulSub = "Mutual solidarity",
        tileSecondary = "Secondary Market",
        tileSecondarySub = "Resell your shares",
        tileTontine = "Halal Tontine",
        tileTontineSub = "Group input buying",
        diasporaCardTag = "Diaspora Mode",
        diasporaCardTitle = "Invest from Abroad",
        diasporaCardDesc = "Convert currencies live, track your shares remotely, and follow every farming milestone in Mali with dedicated alerts.",
        selectCurrency = "Select your currency:",
        exploreDiaspora = "Explore Diaspora Hub",
        governanceOhada = "OHADA Governance & Escrow",
        kpiProjects = "Active Projects",
        kpiSharia = "Sharia Compliant (Takaful)",
        kpiDiaspora = "Diaspora Support",
        kpiEscrow = "Notary Escrow",
        legalFooter = "OHADA Legal Guide, Escrow & Sharia Compliance",
        offlineReady = "Offline Mode Active (Room DB)",
        detailsAndPhotos = "Details & Photos",
        funded100 = "Closed (100%)",
        locateOnMaps = "Locate parcel on GPS Map"
    )

    fun of(lang: LanguageCode): Dict = if (lang == LanguageCode.EN) en else fr

    fun tabLabel(tab: AppTab, lang: LanguageCode): String {
        val isEn = lang == LanguageCode.EN
        return when (tab) {
            AppTab.CONCEPT -> "✨ Concept"
            AppTab.DISCOVER -> if (isEn) "🌱 Projects" else "🌱 Projets"
            AppTab.DIASPORA -> "🌍 Diaspora"
            AppTab.SECONDARY -> if (isEn) "🔄 Secondary Market" else "🔄 Marché Secondaire"
            AppTab.TAKAFUL -> if (isEn) "☪️ Takaful (Islamic)" else "☪️ Takaful (Islamique)"
            AppTab.TONTINE -> if (isEn) "🤝 Halal Tontine" else "🤝 Tontine Halal"
            AppTab.SHOP -> if (isEn) "🛒 Organic Shop" else "🛒 Pré-commandes Bio"
            AppTab.PORTFOLIO -> if (isEn) "💼 Portfolio" else "💼 Portefeuille"
            AppTab.MAP -> if (isEn) "📍 GPS Farms" else "📍 GPS Terrains"
            AppTab.CHAT -> "💬 Chat"
            AppTab.PROFILE -> if (isEn) "👤 Profile" else "👤 Mon Profil"
            AppTab.COMPLIANCE -> if (isEn) "⚖️ Compliance" else "⚖️ Conformité"
            AppTab.ADMIN -> "⚙️ Admin"
        }
    }
}
