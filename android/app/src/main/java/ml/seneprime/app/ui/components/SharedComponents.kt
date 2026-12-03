package ml.seneprime.app.ui.components

import android.speech.tts.TextToSpeech
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Gavel
import androidx.compose.material.icons.filled.Handshake
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import ml.seneprime.app.R
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.CurrencyCode
import ml.seneprime.app.model.LanguageCode
import ml.seneprime.app.model.ThemePreference
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald500
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Emerald950
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.AppStrings
import java.util.Locale

@Composable
fun TrustBanner(dict: AppStrings.Dict) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(Brush.horizontalGradient(listOf(Emerald950, Slate900, Emerald950)))
            .statusBarsPadding()
            .padding(horizontal = 12.dp, vertical = 7.dp),
        contentAlignment = Alignment.Center
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = Icons.Filled.Shield,
                contentDescription = null,
                tint = Amber400,
                modifier = Modifier.size(14.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = dict.escrowBanner,
                color = Color(0xFFD1FAE5),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun TopAppHeader(
    activeTab: AppTab,
    currency: CurrencyCode,
    language: LanguageCode,
    themePreference: ThemePreference,
    dict: AppStrings.Dict,
    onSelectTab: (AppTab) -> Unit,
    onSelectCurrency: (CurrencyCode) -> Unit,
    onToggleLanguage: () -> Unit,
    onToggleTheme: (Boolean) -> Unit
) {
    val isSystemDark = isSystemInDarkTheme()
    val isDark = when (themePreference) {
        ThemePreference.DARK -> true
        ThemePreference.LIGHT -> false
        ThemePreference.SYSTEM -> isSystemDark
    }

    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 2.dp,
        shadowElevation = 2.dp
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            // Row 1: Logo + Actions
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 10.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable { onSelectTab(AppTab.CONCEPT) }
                        .padding(vertical = 2.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color.White)
                            .border(1.dp, Emerald500.copy(alpha = 0.35f), RoundedCornerShape(10.dp))
                            .padding(2.dp)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.logo_seneprime),
                            contentDescription = "SenePrime ML Logo",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(8.dp))
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "SenePrime ",
                                fontWeight = FontWeight.Black,
                                fontSize = 14.sp,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = "ML",
                                fontWeight = FontWeight.Black,
                                fontSize = 14.sp,
                                color = Emerald600
                            )
                        }
                        Text(
                            text = dict.tagline.uppercase(),
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            color = Emerald600
                        )
                    }
                }

                // Compact Action Bar
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    if (activeTab != AppTab.CONCEPT) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(MaterialTheme.colorScheme.surfaceVariant)
                                .clickable { onSelectTab(AppTab.CONCEPT) }
                                .padding(horizontal = 8.dp, vertical = 7.dp)
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = dict.back,
                                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }

                    // FR / EN Toggle
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant)
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(8.dp))
                            .clickable { onToggleLanguage() }
                            .padding(horizontal = 8.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = language.label,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.ExtraBold,
                            fontFamily = FontFamily.Monospace,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                    }

                    // Currency Cycle Button (Compact) + Selector in Tablet/Concept
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(MaterialTheme.colorScheme.primaryContainer)
                            .border(1.dp, Emerald600.copy(alpha = 0.4f), RoundedCornerShape(8.dp))
                            .clickable {
                                val next = when (currency) {
                                    CurrencyCode.XOF -> CurrencyCode.EUR
                                    CurrencyCode.EUR -> CurrencyCode.USD
                                    CurrencyCode.USD -> CurrencyCode.XOF
                                }
                                onSelectCurrency(next)
                            }
                            .padding(horizontal = 7.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = currency.code,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.ExtraBold,
                            fontFamily = FontFamily.Monospace,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                    }

                    // Theme Toggle
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant)
                            .border(1.dp, MaterialTheme.colorScheme.outline, RoundedCornerShape(8.dp))
                            .clickable { onToggleTheme(isDark) }
                            .padding(6.dp)
                    ) {
                        Icon(
                            imageVector = if (isDark) Icons.Filled.LightMode else Icons.Filled.DarkMode,
                            contentDescription = if (isDark) dict.lightMode else dict.darkMode,
                            tint = if (isDark) Amber400 else MaterialTheme.colorScheme.onSurface,
                            modifier = Modifier.size(16.dp)
                        )
                    }

                    // Profile Button
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(
                                if (activeTab == AppTab.PROFILE) Emerald700 else MaterialTheme.colorScheme.primaryContainer
                            )
                            .clickable { onSelectTab(AppTab.PROFILE) }
                            .padding(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AccountCircle,
                            contentDescription = dict.profile,
                            tint = if (activeTab == AppTab.PROFILE) Color.White else MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.size(16.dp)
                        )
                    }

                    // Admin Button
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(Slate900)
                            .border(
                                width = if (activeTab == AppTab.ADMIN) 1.5.dp else 0.dp,
                                color = if (activeTab == AppTab.ADMIN) Emerald500 else Color.Transparent,
                                shape = RoundedCornerShape(8.dp)
                            )
                            .clickable { onSelectTab(AppTab.ADMIN) }
                            .padding(6.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Settings,
                            contentDescription = dict.admin,
                            tint = Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                    }

                    // Invest CTA
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(Emerald600)
                            .clickable { onSelectTab(AppTab.DISCOVER) }
                            .padding(horizontal = 9.dp, vertical = 6.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Filled.TrendingUp,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(13.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                text = dict.invest,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outline)

            // Row 2: Horizontal Scrollable Pill Strip (exact parity with web)
            val tabs = listOf(
                AppTab.CONCEPT,
                AppTab.DISCOVER,
                AppTab.DIASPORA,
                AppTab.SECONDARY,
                AppTab.TAKAFUL,
                AppTab.TONTINE,
                AppTab.SHOP,
                AppTab.PORTFOLIO,
                AppTab.MAP,
                AppTab.CHAT,
                AppTab.ADMIN
            )
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.background)
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 10.dp, vertical = 7.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                tabs.forEach { tab ->
                    val selected = activeTab == tab
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = when {
                            selected && tab == AppTab.ADMIN -> Slate900
                            selected -> Emerald700
                            else -> MaterialTheme.colorScheme.surface
                        },
                        border = BorderStroke(
                            1.dp,
                            if (selected) Emerald700 else MaterialTheme.colorScheme.outline
                        ),
                        modifier = Modifier.clickable { onSelectTab(tab) }
                    ) {
                        Text(
                            text = AppStrings.tabLabel(tab, language),
                            fontSize = 12.sp,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            color = if (selected) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun MobileBottomNav(
    activeTab: AppTab,
    investmentCount: Int,
    language: LanguageCode,
    onSelectTab: (AppTab) -> Unit
) {
    val isEn = language == LanguageCode.EN
    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 8.dp,
        shadowElevation = 10.dp
    ) {
        Column(modifier = Modifier.navigationBarsPadding()) {
            HorizontalDivider(color = MaterialTheme.colorScheme.outline)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 6.dp, horizontal = 4.dp),
                horizontalArrangement = Arrangement.SpaceAround,
                verticalAlignment = Alignment.CenterVertically
            ) {
                BottomNavItem(
                    label = "Concept",
                    emoji = "✨",
                    selected = activeTab == AppTab.CONCEPT,
                    onClick = { onSelectTab(AppTab.CONCEPT) }
                )
                BottomNavIconItem(
                    label = if (isEn) "Projects" else "Projets",
                    icon = Icons.Filled.Eco,
                    selected = activeTab == AppTab.DISCOVER,
                    onClick = { onSelectTab(AppTab.DISCOVER) }
                )
                BottomNavIconItem(
                    label = "GPS",
                    icon = Icons.Filled.LocationOn,
                    selected = activeTab == AppTab.MAP,
                    showPulseDot = true,
                    onClick = { onSelectTab(AppTab.MAP) }
                )
                BottomNavIconItem(
                    label = "Tontine",
                    icon = Icons.Filled.Handshake,
                    selected = activeTab == AppTab.TONTINE,
                    onClick = { onSelectTab(AppTab.TONTINE) }
                )
                BottomNavIconItem(
                    label = if (isEn) "Wallet" else "Portefeuille",
                    icon = Icons.Filled.BarChart,
                    selected = activeTab == AppTab.PORTFOLIO,
                    badgeCount = investmentCount,
                    onClick = { onSelectTab(AppTab.PORTFOLIO) }
                )
                BottomNavIconItem(
                    label = if (isEn) "Profile" else "Profil",
                    icon = Icons.Filled.AccountCircle,
                    selected = activeTab == AppTab.PROFILE,
                    onClick = { onSelectTab(AppTab.PROFILE) }
                )
            }
        }
    }
}

@Composable
private fun BottomNavItem(
    label: String,
    emoji: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (selected) MaterialTheme.colorScheme.primaryContainer else Color.Transparent)
            .clickable { onClick() }
            .padding(horizontal = 8.dp, vertical = 5.dp)
    ) {
        Text(text = emoji, fontSize = 14.sp)
        Spacer(modifier = Modifier.height(2.dp))
        Text(
            text = label,
            fontSize = 10.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
            color = if (selected) Emerald600 else MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 1
        )
    }
}

@Composable
private fun BottomNavIconItem(
    label: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    selected: Boolean,
    badgeCount: Int = 0,
    showPulseDot: Boolean = false,
    onClick: () -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (selected) MaterialTheme.colorScheme.primaryContainer else Color.Transparent)
            .clickable { onClick() }
            .padding(horizontal = 8.dp, vertical = 5.dp)
    ) {
        Box {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = if (selected) Emerald600 else MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.size(18.dp)
            )
            if (showPulseDot) {
                Box(
                    modifier = Modifier
                        .size(6.dp)
                        .clip(CircleShape)
                        .background(Emerald500)
                        .align(Alignment.TopEnd)
                )
            }
            if (badgeCount > 0) {
                Box(
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .clip(CircleShape)
                        .background(Amber400)
                        .padding(horizontal = 4.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = badgeCount.toString(),
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Black,
                        color = Slate950
                    )
                }
            }
        }
        Spacer(modifier = Modifier.height(2.dp))
        Text(
            text = label,
            fontSize = 10.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
            color = if (selected) Emerald600 else MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 1
        )
    }
}

@Composable
fun FooterSection(
    dict: AppStrings.Dict,
    onOpenCompliance: () -> Unit
) {
    Surface(
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = "© 2026 SenePrime ML Agro-Invest · Bamako, Sikasso, Ségou, Mopti & Koulikoro, Mali.",
                fontSize = 11.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Row(
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable { onOpenCompliance() }
                    .padding(horizontal = 8.dp, vertical = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Filled.Gavel,
                    contentDescription = null,
                    tint = Emerald600,
                    modifier = Modifier.size(14.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = dict.legalFooter,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Emerald600
                )
            }
            Text(
                text = dict.offlineReady,
                fontSize = 10.sp,
                fontFamily = FontFamily.Monospace,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

@Composable
fun BambaraAudioGuideOverlay() {
    val context = LocalContext.current
    var isOpen by remember { mutableStateOf(false) }
    var activeIdx by remember { mutableIntStateOf(0) }
    var isPlaying by remember { mutableStateOf(false) }
    var progress by remember { mutableFloatStateOf(0f) }
    var selectedLang by remember { mutableStateOf("bambara") }

    val tts = remember {
        var instance: TextToSpeech? = null
        instance = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                instance?.language = Locale.FRENCH
                instance?.setSpeechRate(0.95f)
            }
        }
        instance
    }

    DisposableEffect(Unit) {
        onDispose {
            tts.stop()
            tts.shutdown()
        }
    }

    val track = SeedData.AUDIO_TRACKS[activeIdx]

    LaunchedEffect(isPlaying, activeIdx) {
        while (isPlaying) {
            delay(100)
            progress += 1f / (track.durationSec * 10f)
            if (progress >= 1f) {
                isPlaying = false
                progress = 0f
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(end = 14.dp, bottom = 12.dp),
        contentAlignment = Alignment.BottomEnd
    ) {
        if (!isOpen) {
            Surface(
                shape = CircleShape,
                color = Amber400,
                shadowElevation = 8.dp,
                border = BorderStroke(2.dp, Color.White),
                modifier = Modifier.clickable { isOpen = true }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Filled.Headphones,
                        contentDescription = "Guide Audio Bambara",
                        tint = Slate950,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "🎙️ Bambara",
                        color = Slate950,
                        fontWeight = FontWeight.Black,
                        fontSize = 12.sp
                    )
                }
            }
        } else {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Slate950,
                shadowElevation = 12.dp,
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.15f)),
                modifier = Modifier.widthIn(max = 340.dp)
            ) {
                Column {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Slate900)
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Filled.Headphones,
                                contentDescription = null,
                                tint = Amber400,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text("Guide Audio Bamanankan", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                                Text("Accessibilité producteurs", color = Color(0xFFFCD34D), fontSize = 10.sp)
                            }
                        }
                        IconButton(
                            onClick = {
                                tts.stop()
                                isPlaying = false
                                progress = 0f
                                isOpen = false
                            },
                            modifier = Modifier.size(28.dp)
                        ) {
                            Icon(Icons.Filled.Close, contentDescription = "Fermer", tint = Color(0xFF94A3B8))
                        }
                    }

                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // Language Switch
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(Slate900)
                                .padding(4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            listOf("bambara" to "🇲🇱 Bamanankan", "french" to "🇫🇷 Français").forEach { (key, label) ->
                                val selected = selectedLang == key
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(if (selected) Amber400 else Color.Transparent)
                                        .clickable {
                                            tts.stop()
                                            isPlaying = false
                                            progress = 0f
                                            selectedLang = key
                                        }
                                        .padding(vertical = 6.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = label,
                                        color = if (selected) Slate950 else Color(0xFF94A3B8),
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 11.sp
                                    )
                                }
                            }
                        }

                        // Pistes
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            SeedData.AUDIO_TRACKS.forEachIndexed { idx, _ ->
                                val selected = activeIdx == idx
                                Surface(
                                    shape = RoundedCornerShape(8.dp),
                                    color = if (selected) Emerald600 else Color.White.copy(alpha = 0.1f),
                                    modifier = Modifier.clickable {
                                        tts.stop()
                                        isPlaying = false
                                        progress = 0f
                                        activeIdx = idx
                                    }
                                ) {
                                    Text(
                                        text = "Piste ${idx + 1}",
                                        color = Color.White,
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 10.sp,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                    )
                                }
                            }
                        }

                        // Transcript Card
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Slate900,
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.1f))
                        ) {
                            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(
                                    text = track.title.uppercase(),
                                    color = Color(0xFFFCD34D),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 10.sp
                                )
                                Text(
                                    text = "\"${if (selectedLang == "bambara") track.bambaraText else track.frenchTranslation}\"",
                                    color = Color(0xFFE2E8F0),
                                    fontSize = 11.sp,
                                    fontStyle = FontStyle.Italic
                                )
                            }
                        }

                        LinearProgressIndicator(
                            progress = { progress.coerceIn(0f, 1f) },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(6.dp)
                                .clip(CircleShape),
                            color = Amber400,
                            trackColor = Color(0xFF1E293B)
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            IconButton(onClick = {
                                tts.stop()
                                isPlaying = false
                                progress = 0f
                            }) {
                                Icon(Icons.Filled.Refresh, contentDescription = "Reset", tint = Color(0xFFCBD5E1))
                            }

                            Button(
                                onClick = {
                                    if (!isPlaying) {
                                        if (selectedLang == "french") {
                                            tts.speak(track.frenchTranslation, TextToSpeech.QUEUE_FLUSH, null, track.id)
                                        }
                                        isPlaying = true
                                    } else {
                                        tts.stop()
                                        isPlaying = false
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Amber400, contentColor = Slate950),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(
                                    imageVector = if (isPlaying) Icons.Filled.Pause else Icons.Filled.PlayArrow,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(if (isPlaying) "Pause" else "Écouter", fontWeight = FontWeight.Black, fontSize = 12.sp)
                            }

                            Text(
                                text = "${track.durationSec}s",
                                color = Color(0xFF94A3B8),
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ToastBanner(message: String?, onDismiss: () -> Unit) {
    AnimatedVisibility(
        visible = message != null,
        enter = fadeIn(),
        exit = fadeOut()
    ) {
        if (message != null) {
            Surface(
                color = Emerald900,
                contentColor = Color.White,
                shape = RoundedCornerShape(14.dp),
                shadowElevation = 6.dp,
                border = BorderStroke(1.dp, Emerald500),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp)
                    .clickable { onDismiss() }
            ) {
                Text(
                    text = message,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                )
            }
        }
    }
}
