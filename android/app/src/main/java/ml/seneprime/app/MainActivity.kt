package ml.seneprime.app

import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.ThemePreference
import ml.seneprime.app.util.LocalLanguageCode
import ml.seneprime.app.ui.components.BambaraAudioGuideOverlay
import ml.seneprime.app.ui.components.FooterSection
import ml.seneprime.app.ui.components.InvestDialog
import ml.seneprime.app.ui.components.MobileBottomNav
import ml.seneprime.app.ui.components.PaymentDialog
import ml.seneprime.app.ui.components.PhoneOtpDialog
import ml.seneprime.app.ui.components.ProjectDetailDialog
import ml.seneprime.app.ui.components.ToastBanner
import ml.seneprime.app.ui.components.TopAppHeader
import ml.seneprime.app.ui.components.TrustBanner
import ml.seneprime.app.ui.screens.AdminScreen
import ml.seneprime.app.ui.screens.ChatScreen
import ml.seneprime.app.ui.screens.ComplianceScreen
import ml.seneprime.app.ui.screens.ConceptScreen
import ml.seneprime.app.ui.screens.DiasporaScreen
import ml.seneprime.app.ui.screens.DiscoverScreen
import ml.seneprime.app.ui.screens.GpsMapScreen
import ml.seneprime.app.ui.screens.PortfolioScreen
import ml.seneprime.app.ui.screens.ProfileScreen
import ml.seneprime.app.ui.screens.SecondaryMarketScreen
import ml.seneprime.app.ui.screens.ShopScreen
import ml.seneprime.app.ui.screens.TakafulScreen
import ml.seneprime.app.ui.screens.TontineScreen
import ml.seneprime.app.ui.theme.SenePrimeTheme
import ml.seneprime.app.util.AppStrings
import ml.seneprime.app.viewmodel.MainViewModel

class MainActivity : ComponentActivity() {
    private val viewModel: MainViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)

        setContent {
            val state by viewModel.uiState.collectAsState()
            val dict = AppStrings.of(state.language)
            val isSystemDark = isSystemInDarkTheme()
            val isDark = when (state.themePreference) {
                ThemePreference.DARK -> true
                ThemePreference.LIGHT -> false
                ThemePreference.SYSTEM -> isSystemDark
            }

            // Status bar sits over dark TrustBanner (always light icons); navigation bar tracks Light/Dark theme
            LaunchedEffect(isDark) {
                enableEdgeToEdge(
                    statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
                    navigationBarStyle = if (isDark) {
                        SystemBarStyle.dark(AndroidColor.TRANSPARENT)
                    } else {
                        SystemBarStyle.light(AndroidColor.TRANSPARENT, AndroidColor.TRANSPARENT)
                    }
                )
            }

            SenePrimeTheme(themePreference = state.themePreference) {
                CompositionLocalProvider(LocalLanguageCode provides state.language) {
                val tabScrollStates = remember { AppTab.entries.associateWith { ScrollState(0) } }
                val scrollState = tabScrollStates.getValue(state.activeTab)

                Scaffold(
                    modifier = Modifier.fillMaxSize().imePadding(),
                    topBar = {
                        Column {
                            TrustBanner(dict = dict)
                            TopAppHeader(
                                activeTab = state.activeTab,
                                currency = state.currency,
                                language = state.language,
                                themePreference = state.themePreference,
                                dict = dict,
                                onSelectTab = viewModel::setTab,
                                onSelectCurrency = viewModel::setCurrency,
                                onToggleLanguage = viewModel::toggleLanguage,
                                onToggleTheme = viewModel::cycleThemePreference
                            )
                            ToastBanner(
                                message = state.toastMessage,
                                onDismiss = viewModel::clearToast
                            )
                        }
                    },
                    bottomBar = {
                        MobileBottomNav(
                            activeTab = state.activeTab,
                            investmentCount = state.persisted.investments.size,
                            language = state.language,
                            onSelectTab = viewModel::setTab
                        )
                    },
                    floatingActionButton = {
                        BambaraAudioGuideOverlay()
                    }
                ) { innerPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding),
                        contentAlignment = Alignment.TopCenter
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .widthIn(max = 560.dp)
                                .verticalScroll(scrollState)
                                .padding(horizontal = 14.dp, vertical = 12.dp)
                        ) {
                        when (state.activeTab) {
                            AppTab.CONCEPT -> ConceptScreen(
                                projects = state.persisted.projects,
                                currency = state.currency,
                                dict = dict,
                                formatCurrency = viewModel::formatCurrency,
                                onSelectCurrency = viewModel::setCurrency,
                                onNavigate = viewModel::setTab,
                                onSimulateInvest = viewModel::simulateInvest
                            )
                            AppTab.DISCOVER -> DiscoverScreen(
                                projects = state.persisted.projects,
                                searchQuery = state.searchQuery,
                                selectedCategory = state.selectedCategory,
                                dict = dict,
                                formatCurrency = viewModel::formatCurrency,
                                onSearchChange = viewModel::setSearchQuery,
                                onCategoryChange = viewModel::setSelectedCategory,
                                onOpenDetail = viewModel::openProjectDetail,
                                onOpenInvest = viewModel::openInvestModal,
                                onLocateOnMap = viewModel::locateProjectOnMap
                            )
                            AppTab.DIASPORA -> DiasporaScreen(
                                persisted = state.persisted,
                                formatCurrency = viewModel::formatCurrency,
                                onOpenOtpModal = viewModel::openPhoneOtpModal,
                                onSimulateInvest = viewModel::simulateInvest,
                                onLocateOnMap = viewModel::locateProjectOnMap
                            )
                            AppTab.SECONDARY -> SecondaryMarketScreen(
                                listings = state.persisted.secondaryListings,
                                investments = state.persisted.investments,
                                formatCurrency = viewModel::formatCurrency,
                                onBuyListing = viewModel::buySecondaryListing,
                                onSellShares = viewModel::sellSharesOnSecondary
                            )
                            AppTab.TAKAFUL -> TakafulScreen(
                                takafulFundTotal = state.persisted.takafulFundTotal,
                                roleTab = state.takafulRoleTab,
                                simCapital = state.takafulSimCapital,
                                faqOpen = state.takafulFaqOpen,
                                formatCurrency = viewModel::formatCurrency,
                                onContribute = viewModel::contributeTakaful,
                                onSelectRoleTab = viewModel::setTakafulRoleTab,
                                onChangeSimCapital = viewModel::setTakafulSimCapital,
                                onToggleFaq = viewModel::toggleTakafulFaq
                            )
                            AppTab.TONTINE -> TontineScreen(
                                persisted = state.persisted,
                                isUserEligible = state.isUserEligibleForTontine,
                                formatCurrency = viewModel::formatCurrency,
                                onNavigate = viewModel::setTab,
                                onUpdateCircles = viewModel::updateTontineCircles,
                                onShowToast = viewModel::showToast
                            )
                            AppTab.SHOP -> ShopScreen(
                                orders = state.persisted.shopOrders,
                                formatCurrency = viewModel::formatCurrency,
                                onPlaceOrder = viewModel::placeShopOrder
                            )
                            AppTab.PORTFOLIO -> PortfolioScreen(
                                persisted = state.persisted,
                                formatCurrency = viewModel::formatCurrency,
                                onNavigate = viewModel::setTab,
                                onLocateOnMap = viewModel::locateProjectOnMap
                            )
                            AppTab.MAP -> GpsMapScreen(
                                projects = state.persisted.projects,
                                investments = state.persisted.investments,
                                focusedProjectId = state.focusedMapProjectId,
                                formatCurrency = viewModel::formatCurrency,
                                onOpenDetail = viewModel::openProjectDetail,
                                onOpenInvest = viewModel::openInvestModal,
                                onShowToast = viewModel::showToast
                            )
                            AppTab.CHAT -> ChatScreen(
                                projects = state.persisted.projects,
                                activeProject = state.chatProject,
                                messages = state.chatMessages,
                                loading = state.chatLoading,
                                onSelectProject = viewModel::selectChatProject,
                                onSendMessage = viewModel::sendChatMessage
                            )
                            AppTab.PROFILE -> ProfileScreen(
                                persisted = state.persisted,
                                isUserEligible = state.isUserEligibleForTontine,
                                onOpenOtpModal = viewModel::openPhoneOtpModal,
                                onUpdateFields = { role, name, email, phone, entity, docId, docRccm, eName, eRel, ePhone ->
                                    viewModel.updateProfileFields(
                                        role = role,
                                        name = name,
                                        email = email,
                                        phone = phone,
                                        entity = entity,
                                        docId = docId,
                                        docRccm = docRccm,
                                        emergencyName = eName,
                                        emergencyRelation = eRel,
                                        emergencyPhone = ePhone
                                    )
                                },
                                onSubmitKyc = viewModel::submitProfileForKyc
                            )
                            AppTab.COMPLIANCE -> ComplianceScreen()
                            AppTab.ADMIN -> AdminScreen(
                                persisted = state.persisted,
                                isAdminUnlocked = state.isAdminUnlocked,
                                formatCurrency = viewModel::formatCurrency,
                                onUnlockAdmin = viewModel::unlockAdmin,
                                onLockAdmin = viewModel::lockAdmin,
                                onApproveApp = viewModel::approveApplication,
                                onVerifyUserPhone = viewModel::verifyUserPhoneFromAdmin,
                                onApproveUser = viewModel::approveUserFromAdmin,
                                onAddProject = viewModel::addProjectFromAdmin,
                                onResetDemo = viewModel::resetDemoData,
                                onShowToast = viewModel::showToast
                            )
                        }

                        Spacer(modifier = Modifier.height(16.dp))
                        FooterSection(
                            dict = dict,
                            onOpenCompliance = { viewModel.setTab(AppTab.COMPLIANCE) }
                        )
                        Spacer(modifier = Modifier.height(68.dp))
                        }
                    }
                }

                // Global Dialogs
                state.detailProject?.let { proj ->
                    ProjectDetailDialog(
                        project = proj,
                        feasibilityData = state.feasibilityData,
                        loadingFeasibility = state.loadingFeasibility,
                        onDismiss = viewModel::closeProjectDetail,
                        onUploadMilestonePhoto = viewModel::updateMilestonePhoto,
                        onLocateOnMap = { viewModel.locateProjectOnMap(it.id) },
                        onOpenInvest = viewModel::openInvestModal
                    )
                }

                state.investProject?.let { proj ->
                    InvestDialog(
                        project = proj,
                        initialShares = state.paymentShares,
                        formatCurrency = viewModel::formatCurrency,
                        onDismiss = viewModel::closeInvestModal,
                        onProceedToPayment = viewModel::proceedToPayment
                    )
                }

                state.paymentProject?.let { proj ->
                    PaymentDialog(
                        project = proj,
                        shares = state.paymentShares,
                        formatCurrency = viewModel::formatCurrency,
                        onDismiss = viewModel::closePaymentModal,
                        onSuccess = viewModel::recordPaymentSuccess
                    )
                }

                if (state.showPhoneOtpModal) {
                    PhoneOtpDialog(
                        onDismiss = viewModel::closePhoneOtpModal,
                        onVerified = viewModel::onPhoneOtpVerified
                    )
                }
                }
            }
        }
    }
}
