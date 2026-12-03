package ml.seneprime.app.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Paint
import android.graphics.Typeface
import android.net.Uri
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.CenterFocusStrong
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Fullscreen
import androidx.compose.material.icons.filled.FullscreenExit
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Navigation
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.SatelliteAlt
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.ZoomIn
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ZoomOut
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import kotlinx.coroutines.launch
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.UserInvestment
import ml.seneprime.app.ui.components.WeatherNdviCard
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald300
import ml.seneprime.app.ui.theme.Emerald500
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.Calculators
import ml.seneprime.app.util.EsriTileEngine
import ml.seneprime.app.util.tr
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.ln
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.roundToLong

private const val MALI_OVERVIEW_LAT = 12.88f
private const val MALI_OVERVIEW_LNG = -6.20f
private const val MALI_OVERVIEW_ZOOM = 6.25f
private const val PARCEL_CLOSE_ZOOM = 14.8f

@Composable
fun GpsMapScreen(
    projects: List<Project>,
    investments: List<UserInvestment>,
    focusedProjectId: String?,
    formatCurrency: (Long) -> String,
    onOpenDetail: (Project) -> Unit,
    onOpenInvest: (Project) -> Unit,
    onShowToast: (String) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var mapFilter by remember { mutableStateOf("all") } // all | invested | available
    var tileType by remember { mutableStateOf("hybrid") } // Default: Esri Satellite Hybrid
    var searchText by remember { mutableStateOf("") }
    var isMapOpen by remember { mutableStateOf(true) }
    var showOverlayPanel by remember { mutableStateOf(true) }
    var isFullscreen by remember { mutableStateOf(false) }

    val investedIds = remember(investments) { investments.map { it.projectId }.toSet() }

    val filteredProjects = remember(projects, mapFilter, searchText, investedIds) {
        val base = when (mapFilter) {
            "invested" -> projects.filter { it.id in investedIds }
            "available" -> projects.filter { it.fundedShares < it.totalShares }
            else -> projects
        }
        val q = searchText.trim().lowercase()
        if (q.isEmpty()) base else base.filter {
            it.name.lowercase().contains(q) || it.region.lowercase().contains(q) || it.location.lowercase().contains(q)
        }
    }

    var selectedId by remember(focusedProjectId) {
        mutableStateOf(focusedProjectId ?: filteredProjects.firstOrNull()?.id ?: projects.firstOrNull()?.id)
    }

    val selectedProject = filteredProjects.firstOrNull { it.id == selectedId }
        ?: filteredProjects.firstOrNull()
        ?: projects.firstOrNull()

    // Camera state backed by Animatable for instant gesture snapping + smooth programmatic flights
    val latAnim = remember { Animatable(MALI_OVERVIEW_LAT) }
    val lngAnim = remember { Animatable(MALI_OVERVIEW_LNG) }
    val zoomAnim = remember { Animatable(MALI_OVERVIEW_ZOOM) }

    fun flyTo(lat: Double, lng: Double, zoom: Float) {
        scope.launch {
            launch { latAnim.animateTo(lat.toFloat(), tween(420)) }
            launch { lngAnim.animateTo(lng.toFloat(), tween(420)) }
            launch { zoomAnim.animateTo(zoom.coerceIn(5.2f, 17.5f), tween(420)) }
        }
    }

    LaunchedEffect(focusedProjectId) {
        if (focusedProjectId != null) {
            selectedId = focusedProjectId
            isMapOpen = true
            showOverlayPanel = true
            val match = projects.firstOrNull { it.id == focusedProjectId }
            if (match != null) {
                flyTo(match.gpsCoords.lat, match.gpsCoords.lng, PARCEL_CLOSE_ZOOM)
            }
        }
    }

    var simShares by remember(selectedProject?.id) { mutableIntStateOf(2) }
    val copiedCoordinatesMsg = "Coordonnées GPS copiées dans le presse-papiers !"

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // Control Bar
        Surface(
            shape = RoundedCornerShape(18.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Filled.LocationOn, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            tr("Cadastre GPS · Esri Satellite", "GPS Cadastre · Esri Satellite"),
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 14.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = if (isMapOpen) Emerald600 else Slate900,
                        modifier = Modifier.clickable { isMapOpen = !isMapOpen }
                    ) {
                        Text(
                            if (isMapOpen) tr("Fermer Carte", "Hide Map") else tr("Ouvrir Carte", "Open Map"),
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }

                // Scope Filters
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf(
                        "all" to "Toutes (${projects.size})",
                        "invested" to "Mes Parcelles (${investedIds.size})",
                        "available" to "Opportunités"
                    ).forEach { (k, lbl) ->
                        val act = mapFilter == k
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (act) Emerald600 else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.clickable { mapFilter = k }
                        ) {
                            Text(
                                lbl,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (act) Color.White else MaterialTheme.colorScheme.onSurface,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                            )
                        }
                    }
                }

                // Esri Layer Modes (Default: Satellite Hybrid)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf(
                        "hybrid" to "🛰️ Hybride Esri",
                        "satellite" to "🌍 Satellite",
                        "terrain" to "⛰️ Relief",
                        "roadmap" to "🗺️ Routier"
                    ).forEach { (k, lbl) ->
                        val act = tileType == k
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (act) Slate900 else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.clickable { tileType = k }
                        ) {
                            Text(
                                lbl,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (act) Color.White else MaterialTheme.colorScheme.onSurface,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                            )
                        }
                    }
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.clickable { showOverlayPanel = !showOverlayPanel }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                if (showOverlayPanel) Icons.Filled.VisibilityOff else Icons.Filled.Visibility,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.onPrimaryContainer,
                                modifier = Modifier.size(13.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                if (showOverlayPanel) "Masquer fiche" else "Afficher fiche",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = searchText,
                    onValueChange = { searchText = it },
                    placeholder = { Text("Filtrer parcelle ou région (Sikasso, Niono, Mopti...)", fontSize = 12.sp) },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null, modifier = Modifier.size(18.dp)) },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        if (!isMapOpen) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Slate900,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Carte Esri Satellite Réduite", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                    Text("Réouvrez la vue satellite hybride interactive pour explorer les parcelles.", color = Color(0xFF94A3B8), fontSize = 12.sp)
                    Button(
                        onClick = { isMapOpen = true },
                        colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                        modifier = Modifier.heightIn(min = 44.dp)
                    ) {
                        Text("Ouvrir la Carte Esri Hybride")
                    }
                }
            }
        } else {
            EsriCadastreMapCanvas(
                projects = filteredProjects,
                investedIds = investedIds,
                selectedProject = selectedProject,
                tileType = tileType,
                latAnim = latAnim,
                lngAnim = lngAnim,
                zoomAnim = zoomAnim,
                onSelectProject = { proj ->
                    selectedId = proj.id
                    showOverlayPanel = true
                    val targetZ = if (zoomAnim.value < 10.5f) PARCEL_CLOSE_ZOOM else zoomAnim.value
                    flyTo(proj.gpsCoords.lat, proj.gpsCoords.lng, targetZ)
                },
                onOverviewMali = {
                    flyTo(MALI_OVERVIEW_LAT.toDouble(), MALI_OVERVIEW_LNG.toDouble(), MALI_OVERVIEW_ZOOM)
                },
                onZoomSelected = {
                    selectedProject?.let {
                        flyTo(it.gpsCoords.lat, it.gpsCoords.lng, PARCEL_CLOSE_ZOOM)
                    }
                },
                onToggleFullscreen = { isFullscreen = true },
                modifier = Modifier.fillMaxWidth().height(340.dp)
            )
        }

        // Quick Parcel Chips
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            filteredProjects.forEach { proj ->
                val active = proj.id == selectedProject?.id
                val isInv = proj.id in investedIds
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (active) Emerald700 else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, if (active) Emerald700 else MaterialTheme.colorScheme.outline),
                    modifier = Modifier.clickable {
                        selectedId = proj.id
                        showOverlayPanel = true
                        flyTo(proj.gpsCoords.lat, proj.gpsCoords.lng, PARCEL_CLOSE_ZOOM)
                    }
                ) {
                    Row(modifier = Modifier.padding(horizontal = 11.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(if (isInv) "⭐" else "📍", fontSize = 12.sp)
                        Spacer(modifier = Modifier.width(5.dp))
                        Text(
                            text = proj.location,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (active) Color.White else MaterialTheme.colorScheme.onSurface
                        )
                    }
                }
            }
        }

        // Selected Parcel Detail Card
        if (showOverlayPanel && selectedProject != null) {
            val boundary = SeedData.CADASTRE_DATA[selectedProject.id]
            val remaining = max(0, selectedProject.totalShares - selectedProject.fundedShares)
            val safeShares = simShares.coerceIn(1, max(1, remaining))
            val simCost = safeShares * selectedProject.sharePrice
            val simGain = (simCost * (selectedProject.expectedRoi / 100.0)).roundToLong()

            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${selectedProject.category} · ${selectedProject.region}", color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                            Text(selectedProject.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            Text(
                                text = "GPS: ${selectedProject.gpsCoords.lat}, ${selectedProject.gpsCoords.lng} · ${boundary?.areaHectares ?: 50} Ha",
                                fontFamily = FontFamily.Monospace,
                                fontSize = 11.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        IconButton(onClick = {
                            val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                            cm.setPrimaryClip(ClipData.newPlainText("GPS", "${selectedProject.gpsCoords.lat}, ${selectedProject.gpsCoords.lng}"))
                            onShowToast(copiedCoordinatesMsg)
                        }) {
                            Icon(Icons.Filled.ContentCopy, contentDescription = "Copier GPS", tint = MaterialTheme.colorScheme.primary)
                        }
                    }

                    WeatherNdviCard(projectId = selectedProject.id)

                    if (remaining > 0) {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text("Simulation Parcelle ($safeShares parts) :", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    Text("${formatCurrency(simCost)} → +${formatCurrency(simGain)}", fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, color = MaterialTheme.colorScheme.primary)
                                }
                                Slider(
                                    value = safeShares.toFloat(),
                                    onValueChange = { simShares = it.roundToInt() },
                                    valueRange = 1f..max(1, remaining).toFloat(),
                                    colors = SliderDefaults.colors(thumbColor = Emerald600, activeTrackColor = Emerald600)
                                )
                            }
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = {
                                val uri = Uri.parse("https://www.google.com/maps/dir/?api=1&destination=${selectedProject.gpsCoords.lat},${selectedProject.gpsCoords.lng}")
                                context.startActivity(Intent(Intent.ACTION_VIEW, uri))
                            },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Icon(Icons.Filled.Navigation, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Itinéraire Maps", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = {
                                val dial = Uri.parse("tel:${selectedProject.manager.phone.replace(" ", "")}")
                                context.startActivity(Intent(Intent.ACTION_DIAL, dial))
                            },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.heightIn(min = 44.dp)
                        ) {
                            Icon(Icons.Filled.Call, contentDescription = "Appeler", modifier = Modifier.size(14.dp))
                        }
                        OutlinedButton(
                            onClick = {
                                val share = Intent(Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(Intent.EXTRA_TEXT, "Parcelle SenePrime ML : ${selectedProject.name} (${selectedProject.gpsCoords.lat}, ${selectedProject.gpsCoords.lng}) · +${selectedProject.expectedRoi}% ROI")
                                }
                                context.startActivity(Intent.createChooser(share, "Partager la parcelle"))
                            },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.heightIn(min = 44.dp)
                        ) {
                            Icon(Icons.Filled.Share, contentDescription = "Partager", modifier = Modifier.size(14.dp))
                        }
                    }

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = { onOpenDetail(selectedProject) },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Text("Photos & Drones", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                        Button(
                            onClick = { onOpenInvest(selectedProject) },
                            enabled = remaining > 0,
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Text(if (remaining > 0) "Investir" else "100% Financé", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }

    if (isFullscreen) {
        Dialog(onDismissRequest = { isFullscreen = false }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
            Surface(color = Slate950, modifier = Modifier.fillMaxSize()) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .statusBarsPadding()
                        .navigationBarsPadding()
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Esri Satellite Hybride — Mali", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            selectedProject?.let {
                                Text(it.location, color = Emerald300, fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                        IconButton(onClick = { isFullscreen = false }) {
                            Icon(Icons.Filled.FullscreenExit, contentDescription = "Quitter", tint = Color.White)
                        }
                    }
                    EsriCadastreMapCanvas(
                        projects = filteredProjects,
                        investedIds = investedIds,
                        selectedProject = selectedProject,
                        tileType = tileType,
                        latAnim = latAnim,
                        lngAnim = lngAnim,
                        zoomAnim = zoomAnim,
                        onSelectProject = { proj ->
                            selectedId = proj.id
                            flyTo(proj.gpsCoords.lat, proj.gpsCoords.lng, PARCEL_CLOSE_ZOOM)
                        },
                        onOverviewMali = {
                            flyTo(MALI_OVERVIEW_LAT.toDouble(), MALI_OVERVIEW_LNG.toDouble(), MALI_OVERVIEW_ZOOM)
                        },
                        onZoomSelected = {
                            selectedProject?.let {
                                flyTo(it.gpsCoords.lat, it.gpsCoords.lng, PARCEL_CLOSE_ZOOM)
                            }
                        },
                        onToggleFullscreen = { isFullscreen = false },
                        isFullscreenMode = true,
                        modifier = Modifier.fillMaxWidth().weight(1f)
                    )
                }
            }
        }
    }
}

@Composable
private fun EsriCadastreMapCanvas(
    projects: List<Project>,
    investedIds: Set<String>,
    selectedProject: Project?,
    tileType: String,
    latAnim: Animatable<Float, *>,
    lngAnim: Animatable<Float, *>,
    zoomAnim: Animatable<Float, *>,
    onSelectProject: (Project) -> Unit,
    onOverviewMali: () -> Unit,
    onZoomSelected: () -> Unit,
    onToggleFullscreen: () -> Unit,
    isFullscreenMode: Boolean = false,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val density = LocalDensity.current.density
    val scope = rememberCoroutineScope()
    val tileEpoch by EsriTileEngine.tileEpoch.collectAsState()
    val activeDownloads by EsriTileEngine.activeDownloads.collectAsState()
    val cachedTileCount by EsriTileEngine.cachedTileCount.collectAsState()

    LaunchedEffect(Unit) {
        EsriTileEngine.refreshDiskStats(context)
    }

    val baseTileVisualPx = 210f * density
    val latestProjects by rememberUpdatedState(projects)
    val latestOnSelect by rememberUpdatedState(onSelectProject)

    val fallbackBg = when (tileType) {
        "terrain" -> Color(0xFFE7EFE3)
        "roadmap" -> Color(0xFFF1F5F9)
        else -> Color(0xFF0A2E23)
    }
    val fallbackGrid = when (tileType) {
        "terrain", "roadmap" -> Color(0xFF94A3B8).copy(alpha = 0.25f)
        else -> Color(0xFF10B981).copy(alpha = 0.14f)
    }
    val useLightLabel = tileType == "hybrid" || tileType == "satellite"
    val layerKeys = remember(tileType) { EsriTileEngine.layerKeysFor(tileType) }

    Box(
        modifier = modifier
            .clip(RoundedCornerShape(22.dp))
            .background(fallbackBg)
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(Unit) {
                    detectTransformGestures { _, pan, zoomChange, _ ->
                        scope.launch {
                            val nextZoom = (zoomAnim.value + (ln(zoomChange.toDouble()) / ln(2.0)).toFloat()).coerceIn(5.2f, 17.5f)
                            val worldSizePx = 2.0.pow(nextZoom.toDouble()) * baseTileVisualPx
                            val nextNormX = EsriTileEngine.lngToNormX(lngAnim.value.toDouble()) - (pan.x / worldSizePx)
                            val nextNormY = EsriTileEngine.latToNormY(latAnim.value.toDouble()) - (pan.y / worldSizePx)
                            val nextLng = ((nextNormX * 360.0) - 180.0).coerceIn(-16.0, 4.0)
                            val nextLat = EsriTileEngine.normYToLat(nextNormY).coerceIn(5.5, 22.0)

                            zoomAnim.snapTo(nextZoom)
                            latAnim.snapTo(nextLat.toFloat())
                            lngAnim.snapTo(nextLng.toFloat())
                        }
                    }
                }
                .pointerInput(Unit) {
                    detectTapGestures { tapOffset ->
                        val w = size.width.toFloat()
                        val h = size.height.toFloat()
                        val currentZoom = zoomAnim.value
                        val tileZ = floor(currentZoom.toDouble()).toInt().coerceIn(5, 16)
                        val fracScale = 2.0.pow((currentZoom - tileZ).toDouble()).toFloat()
                        val tileDrawPx = baseTileVisualPx * fracScale
                        val tilesCount = 1 shl tileZ
                        val cTx = EsriTileEngine.lngToNormX(lngAnim.value.toDouble()) * tilesCount
                        val cTy = EsriTileEngine.latToNormY(latAnim.value.toDouble()) * tilesCount

                        val hitRadiusPx = 36f * density
                        var bestProj: Project? = null
                        var bestDist = hitRadiusPx
                        latestProjects.forEach { proj ->
                            val px = w / 2f + ((EsriTileEngine.lngToNormX(proj.gpsCoords.lng) * tilesCount - cTx) * tileDrawPx).toFloat()
                            val py = h / 2f + ((EsriTileEngine.latToNormY(proj.gpsCoords.lat) * tilesCount - cTy) * tileDrawPx).toFloat()
                            val d = hypot(tapOffset.x - px, tapOffset.y - py)
                            if (d <= bestDist) {
                                bestDist = d
                                bestProj = proj
                            }
                        }
                        bestProj?.let { latestOnSelect(it) }
                    }
                }
        ) {
            // Observe tileEpoch so Canvas redraws immediately when background tiles arrive
            val _epochRef = tileEpoch
            if (_epochRef < 0) return@Canvas

            val w = size.width
            val h = size.height
            val currentZoom = zoomAnim.value
            val tileZ = floor(currentZoom.toDouble()).toInt().coerceIn(5, 16)
            val fracScale = 2.0.pow((currentZoom - tileZ).toDouble()).toFloat()
            val tileDrawPx = baseTileVisualPx * fracScale
            val tilesCount = 1 shl tileZ

            val cTx = EsriTileEngine.lngToNormX(lngAnim.value.toDouble()) * tilesCount
            val cTy = EsriTileEngine.latToNormY(latAnim.value.toDouble()) * tilesCount

            fun toScreen(lat: Double, lng: Double): Offset {
                val tx = EsriTileEngine.lngToNormX(lng) * tilesCount
                val ty = EsriTileEngine.latToNormY(lat) * tilesCount
                return Offset(
                    x = w / 2f + ((tx - cTx) * tileDrawPx).toFloat(),
                    y = h / 2f + ((ty - cTy) * tileDrawPx).toFloat()
                )
            }

            // 1. Subtle offline vector grid underneath tiles
            for (i in 1..5) {
                val gx = (w / 6f) * i
                val gy = (h / 6f) * i
                drawLine(fallbackGrid, Offset(gx, 0f), Offset(gx, h), strokeWidth = 1f)
                drawLine(fallbackGrid, Offset(0f, gy), Offset(w, gy), strokeWidth = 1f)
            }

            // 2. Render Esri Slippy Tiles (Base + Hybrid Reference Overlays)
            val halfTilesX = (w / 2f) / tileDrawPx
            val halfTilesY = (h / 2f) / tileDrawPx
            val minTx = floor((cTx - halfTilesX)).toInt().coerceIn(0, tilesCount - 1)
            val maxTx = floor((cTx + halfTilesX)).toInt().coerceIn(0, tilesCount - 1)
            val minTy = floor((cTy - halfTilesY)).toInt().coerceIn(0, tilesCount - 1)
            val maxTy = floor((cTy + halfTilesY)).toInt().coerceIn(0, tilesCount - 1)

            val baseLayerKey = layerKeys.first()
            for (ty in minTy..maxTy) {
                for (tx in minTx..maxTx) {
                    val left = w / 2f + ((tx - cTx) * tileDrawPx).toFloat()
                    val top = h / 2f + ((ty - cTy) * tileDrawPx).toFloat()
                    val x0 = floor(left.toDouble()).toInt()
                    val y0 = floor(top.toDouble()).toInt()
                    val x1 = ceil((left + tileDrawPx).toDouble()).toInt()
                    val y1 = ceil((top + tileDrawPx).toDouble()).toInt()
                    val dstOffset = IntOffset(x0, y0)
                    val dstSize = IntSize(max(1, x1 - x0), max(1, y1 - y0))

                    // Trigger async downloads for base + overlays
                    layerKeys.forEach { key ->
                        EsriTileEngine.requestTile(context, key, tileZ, tx, ty)
                    }

                    // Draw base tile or parent-tile fallback to avoid blank seams while zooming
                    val baseBmp = EsriTileEngine.getCachedTile(baseLayerKey, tileZ, tx, ty)
                    if (baseBmp != null) {
                        drawImage(image = baseBmp, dstOffset = dstOffset, dstSize = dstSize)
                    } else {
                        for (up in 1..2) {
                            val pz = tileZ - up
                            if (pz < 5) break
                            val factor = 1 shl up
                            val ptx = tx / factor
                            val pty = ty / factor
                            val parentBmp = EsriTileEngine.getCachedTile(baseLayerKey, pz, ptx, pty)
                            if (parentBmp != null) {
                                val subSize = parentBmp.width / factor
                                val sx = (tx % factor) * subSize
                                val sy = (ty % factor) * subSize
                                drawImage(
                                    image = parentBmp,
                                    srcOffset = IntOffset(sx, sy),
                                    srcSize = IntSize(max(1, subSize), max(1, subSize)),
                                    dstOffset = dstOffset,
                                    dstSize = dstSize
                                )
                                break
                            }
                        }
                    }

                    // Composite Hybrid reference overlays (transportation + boundaries/places)
                    for (i in 1 until layerKeys.size) {
                        val overlayBmp = EsriTileEngine.getCachedTile(layerKeys[i], tileZ, tx, ty)
                        if (overlayBmp != null) {
                            drawImage(image = overlayBmp, dstOffset = dstOffset, dstSize = dstSize)
                        }
                    }
                }
            }

            // 3. Draw Cadastral Parcel Polygons & Pins at exact Web-Mercator coordinates
            projects.forEach { proj ->
                val boundary = SeedData.CADASTRE_DATA[proj.id]?.coordinates
                    ?: Calculators.generateParcelPolygon(proj.gpsCoords.lat, proj.gpsCoords.lng)
                val center = toScreen(proj.gpsCoords.lat, proj.gpsCoords.lng)
                val isSelected = proj.id == selectedProject?.id
                val isInvested = proj.id in investedIds

                // Boost small polygon visibility smoothly when zoomed out to country overview
                val visualScaleBoost = if (currentZoom < 11.5f) {
                    2.0.pow((11.5 - currentZoom).coerceAtMost(5.0))
                } else 1.0

                val polyPts = boundary.map { coord ->
                    val dLat = (coord.lat - proj.gpsCoords.lat) * visualScaleBoost
                    val dLng = (coord.lng - proj.gpsCoords.lng) * visualScaleBoost
                    toScreen(proj.gpsCoords.lat + dLat, proj.gpsCoords.lng + dLng)
                }
                val polyPath = Path().apply {
                    polyPts.forEachIndexed { i, pt ->
                        if (i == 0) moveTo(pt.x, pt.y) else lineTo(pt.x, pt.y)
                    }
                    close()
                }
                val fillC = if (isInvested) Amber400.copy(alpha = 0.28f) else Emerald500.copy(alpha = 0.28f)
                val strokeC = if (isSelected) Color.White else if (isInvested) Amber400 else Emerald500
                drawPath(polyPath, color = fillC)
                drawPath(polyPath, color = strokeC, style = Stroke(width = if (isSelected) 4f else 2.2f))

                if (isSelected) {
                    drawCircle(color = Emerald500.copy(alpha = 0.34f), radius = 28f * (density / 2.5f).coerceAtLeast(1f), center = center)
                }
                drawCircle(color = Color.White, radius = if (isSelected) 14f else 10.5f, center = center)
                drawCircle(
                    color = if (isInvested) Amber400 else Emerald600,
                    radius = if (isSelected) 9.5f else 7.2f,
                    center = center
                )

                drawIntoCanvas { canvas ->
                    val strokePaint = Paint().apply {
                        isAntiAlias = true
                        style = Paint.Style.STROKE
                        strokeWidth = 5f
                        color = if (useLightLabel) android.graphics.Color.argb(215, 2, 6, 23) else android.graphics.Color.argb(215, 255, 255, 255)
                        textSize = 12.5f * density
                        typeface = Typeface.DEFAULT_BOLD
                    }
                    val fillPaint = Paint().apply {
                        isAntiAlias = true
                        color = if (useLightLabel) android.graphics.Color.WHITE else android.graphics.Color.rgb(15, 23, 42)
                        textSize = 12.5f * density
                        typeface = Typeface.DEFAULT_BOLD
                    }
                    val shortRegion = proj.region.substringAfter("de ").substringBefore(",")
                    canvas.nativeCanvas.drawText(shortRegion, center.x + 15f, center.y + 6f, strokePaint)
                    canvas.nativeCanvas.drawText(shortRegion, center.x + 15f, center.y + 6f, fillPaint)
                }
            }
        }

        // Top Overlay Title + Quick Camera Modes + Zoom Controls
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Top
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Surface(shape = RoundedCornerShape(10.dp), color = Slate900.copy(alpha = 0.88f)) {
                    Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                        if (activeDownloads > 0) {
                            CircularProgressIndicator(
                                color = Emerald300,
                                strokeWidth = 2.dp,
                                modifier = Modifier.size(13.dp)
                            )
                        } else {
                            Icon(Icons.Filled.SatelliteAlt, contentDescription = null, tint = Emerald300, modifier = Modifier.size(14.dp))
                        }
                        Spacer(modifier = Modifier.width(6.dp))
                        val styleTag = when (tileType) {
                            "satellite" -> "Esri Satellite"
                            "terrain" -> tr("Esri Relief", "Esri Terrain")
                            "roadmap" -> tr("Esri Routier", "Esri Streets")
                            else -> tr("Esri Hybride", "Esri Hybrid")
                        }
                        Text("$styleTag · ${projects.size} " + tr("parcelles", "parcels"), color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = Emerald700.copy(alpha = 0.92f),
                        modifier = Modifier.clickable { onZoomSelected() }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.CenterFocusStrong, contentDescription = null, tint = Color.White, modifier = Modifier.size(12.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(tr("Zoom Parcelle", "Zoom Parcel"), color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = Slate900.copy(alpha = 0.85f),
                        modifier = Modifier.clickable { onOverviewMali() }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Public, contentDescription = null, tint = Emerald300, modifier = Modifier.size(12.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(tr("Vue Mali", "Mali View"), color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    if (cachedTileCount > 0) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = Slate900.copy(alpha = 0.85f),
                            modifier = Modifier.clickable { EsriTileEngine.clearCache(context) }
                        ) {
                            Row(modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text("Cache ($cachedTileCount)", color = Amber400, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                Spacer(modifier = Modifier.width(3.dp))
                                Icon(Icons.Filled.Close, contentDescription = "Purger", tint = Amber400, modifier = Modifier.size(11.dp))
                            }
                        }
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                MapControlChip(Icons.Filled.ZoomIn) {
                    scope.launch {
                        zoomAnim.animateTo((zoomAnim.value + 1.0f).coerceAtMost(17.5f), tween(260))
                    }
                }
                MapControlChip(Icons.Filled.ZoomOut) {
                    scope.launch {
                        zoomAnim.animateTo((zoomAnim.value - 1.0f).coerceAtLeast(5.2f), tween(260))
                    }
                }
                MapControlChip(Icons.Filled.MyLocation) { onZoomSelected() }
                MapControlChip(if (isFullscreenMode) Icons.Filled.FullscreenExit else Icons.Filled.Fullscreen) { onToggleFullscreen() }
            }
        }

        // Bottom Bar: Quick Parcel Chips + Esri Attribution
        Column(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(5.dp)
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                Surface(shape = RoundedCornerShape(6.dp), color = Slate950.copy(alpha = 0.72f)) {
                    Text(
                        "Tiles © Esri — World Imagery & Hybrid",
                        color = Color(0xFFE2E8F0),
                        fontSize = 9.sp,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                projects.forEach { proj ->
                    val act = proj.id == selectedProject?.id
                    val isInv = proj.id in investedIds
                    Surface(
                        shape = CircleShape,
                        color = if (act) Emerald600 else Slate900.copy(alpha = 0.88f),
                        border = BorderStroke(1.dp, if (isInv) Amber400 else Emerald500.copy(alpha = 0.55f)),
                        modifier = Modifier.clickable { onSelectProject(proj) }
                    ) {
                        Text(
                            "${if (isInv) "⭐" else "📍"} ${proj.region.substringAfter("de ").substringBefore(",")}",
                            color = Color.White,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun MapControlChip(icon: ImageVector, onClick: () -> Unit) {
    Surface(
        shape = CircleShape,
        color = Slate900.copy(alpha = 0.9f),
        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.18f)),
        modifier = Modifier.size(36.dp).clickable { onClick() }
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(icon, contentDescription = null, tint = Color.White, modifier = Modifier.size(17.dp))
        }
    }
}
