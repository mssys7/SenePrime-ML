package ml.seneprime.app.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Paint
import android.graphics.Typeface
import android.net.Uri
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Fullscreen
import androidx.compose.material.icons.filled.FullscreenExit
import androidx.compose.material.icons.filled.Layers
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.filled.Navigation
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material.icons.filled.ZoomIn
import androidx.compose.material.icons.filled.ZoomOut
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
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
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.UserInvestment
import ml.seneprime.app.ui.components.WeatherNdviCard
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald300
import ml.seneprime.app.ui.theme.Emerald500
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald950
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.Calculators
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.roundToLong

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
    var mapFilter by remember { mutableStateOf("all") } // invested | available | all
    var categoryFilter by remember { mutableStateOf("Tous") }
    var tileType by remember { mutableStateOf("satellite") } // satellite | terrain | roadmap
    var searchText by remember { mutableStateOf("") }
    var isMapOpen by remember { mutableStateOf(true) }
    var showOverlayPanel by remember { mutableStateOf(true) }
    var isFullscreen by remember { mutableStateOf(false) }

    val investedIds = remember(investments) { investments.map { it.projectId }.toSet() }

    val filteredProjects = remember(projects, mapFilter, categoryFilter, searchText, investedIds) {
        val base = when (mapFilter) {
            "invested" -> projects.filter { it.id in investedIds }
            "available" -> projects.filter { it.fundedShares < it.totalShares }
            else -> projects
        }
        val byCat = if (categoryFilter == "Tous") base else base.filter { it.category == categoryFilter }
        val q = searchText.trim().lowercase()
        if (q.isEmpty()) byCat else byCat.filter {
            it.name.lowercase().contains(q) || it.region.lowercase().contains(q) || it.location.lowercase().contains(q)
        }
    }

    var selectedId by remember(focusedProjectId) {
        mutableStateOf(focusedProjectId ?: filteredProjects.firstOrNull()?.id ?: projects.firstOrNull()?.id)
    }

    LaunchedEffect(focusedProjectId) {
        if (focusedProjectId != null) {
            selectedId = focusedProjectId
            isMapOpen = true
            showOverlayPanel = true
        }
    }

    val selectedProject = filteredProjects.firstOrNull { it.id == selectedId }
        ?: filteredProjects.firstOrNull()
        ?: projects.firstOrNull()

    var zoomFactor by remember { mutableFloatStateOf(1f) }
    var panOffset by remember { mutableStateOf(Offset.Zero) }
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
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.LocationOn, contentDescription = null, tint = Emerald600, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Cadastre GPS & Terres du Mali", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                    }
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = if (isMapOpen) Emerald600 else Slate900,
                        modifier = Modifier.clickable { isMapOpen = !isMapOpen }
                    ) {
                        Text(
                            if (isMapOpen) "Fermer la Carte" else "Ouvrir la Carte GPS",
                            color = Color.White,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                        )
                    }
                }

                // View Scope Filters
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
                            Text(lbl, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = if (act) Color.White else MaterialTheme.colorScheme.onSurface, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                        }
                    }
                }

                // Tile Modes
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                    listOf("satellite" to "🛰️ Satellite", "terrain" to "⛰️ Relief", "roadmap" to "🗺️ Routier").forEach { (k, lbl) ->
                        val act = tileType == k
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (act) Slate900 else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.clickable { tileType = k }
                        ) {
                            Text(lbl, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = if (act) Color.White else MaterialTheme.colorScheme.onSurface, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                        }
                    }
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.clickable { showOverlayPanel = !showOverlayPanel }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(if (showOverlayPanel) Icons.Filled.VisibilityOff else Icons.Filled.Visibility, contentDescription = null, tint = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(if (showOverlayPanel) "Masquer fiche" else "Afficher fiche", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onPrimaryContainer)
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
                    Text("Carte GPS Réduite", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                    Text("Consultez rapidement la fiche parcelle ou réouvrez la vue satellite interactive.", color = Color(0xFF94A3B8), fontSize = 12.sp)
                    Button(onClick = { isMapOpen = true }, colors = ButtonDefaults.buttonColors(containerColor = Emerald600)) {
                        Text("Ouvrir la Carte Interactive")
                    }
                }
            }
        } else {
            MaliCadastreMapCanvas(
                projects = filteredProjects,
                investedIds = investedIds,
                selectedId = selectedProject?.id,
                tileType = tileType,
                zoomFactor = zoomFactor,
                panOffset = panOffset,
                onZoomChange = { zoomFactor = it },
                onPanChange = { panOffset = it },
                onSelectProject = {
                    selectedId = it.id
                    showOverlayPanel = true
                },
                onToggleFullscreen = { isFullscreen = true },
                modifier = Modifier.fillMaxWidth().height(320.dp)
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
                    }
                ) {
                    Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp), verticalAlignment = Alignment.CenterVertically) {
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
                            Text("${selectedProject.category} · ${selectedProject.region}", color = Emerald600, fontWeight = FontWeight.Bold, fontSize = 11.sp)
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
                            Icon(Icons.Filled.ContentCopy, contentDescription = "Copier GPS", tint = Emerald600)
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
                                    Text("${formatCurrency(simCost)} → +${formatCurrency(simGain)}", fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, color = Emerald600)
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
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Text("Photos & Drones", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                        Button(
                            onClick = { onOpenInvest(selectedProject) },
                            enabled = remaining > 0,
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            shape = RoundedCornerShape(10.dp),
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
                        Text("Carte Satellite Plein Écran — Mali", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                        IconButton(onClick = { isFullscreen = false }) {
                            Icon(Icons.Filled.FullscreenExit, contentDescription = "Quitter", tint = Color.White)
                        }
                    }
                    MaliCadastreMapCanvas(
                        projects = filteredProjects,
                        investedIds = investedIds,
                        selectedId = selectedProject?.id,
                        tileType = tileType,
                        zoomFactor = zoomFactor,
                        panOffset = panOffset,
                        onZoomChange = { zoomFactor = it },
                        onPanChange = { panOffset = it },
                        onSelectProject = { selectedId = it.id },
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
private fun MaliCadastreMapCanvas(
    projects: List<Project>,
    investedIds: Set<String>,
    selectedId: String?,
    tileType: String,
    zoomFactor: Float,
    panOffset: Offset,
    onZoomChange: (Float) -> Unit,
    onPanChange: (Offset) -> Unit,
    onSelectProject: (Project) -> Unit,
    onToggleFullscreen: () -> Unit,
    isFullscreenMode: Boolean = false,
    modifier: Modifier = Modifier
) {
    // Mali bounding box centered around agricultural belts (-9.2 to -3.2 lng, 10.5 to 15.3 lat)
    val minLng = -9.2
    val maxLng = -3.2
    val minLat = 10.6
    val maxLat = 15.2

    val bgColor = when (tileType) {
        "terrain" -> Color(0xFFE7EFE3)
        "roadmap" -> Color(0xFFF1F5F9)
        else -> Color(0xFF0A2E23)
    }
    val gridColor = when (tileType) {
        "terrain", "roadmap" -> Color(0xFF94A3B8).copy(alpha = 0.25f)
        else -> Color(0xFF10B981).copy(alpha = 0.14f)
    }
    val riverColor = when (tileType) {
        "roadmap" -> Color(0xFF60A5FA)
        "terrain" -> Color(0xFF38BDF8)
        else -> Color(0xFF0284C7).copy(alpha = 0.65f)
    }
    val labelPaintColor = if (tileType == "satellite") android.graphics.Color.WHITE else android.graphics.Color.rgb(15, 23, 42)

    Box(
        modifier = modifier
            .clip(RoundedCornerShape(22.dp))
            .background(bgColor)
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(Unit) {
                    detectTransformGestures { _, pan, zoom, _ ->
                        onZoomChange((zoomFactor * zoom).coerceIn(0.85f, 3.5f))
                        onPanChange(
                            Offset(
                                x = (panOffset.x + pan.x).coerceIn(-450f, 450f),
                                y = (panOffset.y + pan.y).coerceIn(-450f, 450f)
                            )
                        )
                    }
                }
        ) {
            val w = size.width
            val h = size.height
            fun toScreen(lat: Double, lng: Double): Offset {
                val nx = ((lng - minLng) / (maxLng - minLng)).toFloat()
                val ny = (1.0 - ((lat - minLat) / (maxLat - minLat))).toFloat()
                val cx = w / 2f
                val cy = h / 2f
                return Offset(
                    x = cx + (nx * w - cx) * zoomFactor + panOffset.x,
                    y = cy + (ny * h - cy) * zoomFactor + panOffset.y
                )
            }

            // Lat/Lng Grid
            for (i in 1..6) {
                val gx = (w / 7f) * i
                val gy = (h / 7f) * i
                drawLine(gridColor, Offset(gx, 0f), Offset(gx, h), strokeWidth = 1f)
                drawLine(gridColor, Offset(0f, gy), Offset(w, gy), strokeWidth = 1f)
            }

            // Niger River Path across Bamako -> Koulikoro -> Segou -> Mopti
            val riverPts = listOf(
                12.6392 to -8.0029,
                12.8628 to -7.5598,
                13.4317 to -6.2157,
                14.2500 to -5.5000,
                14.4916 to -4.1979
            ).map { (lt, lg) -> toScreen(lt, lg) }

            val riverPath = Path().apply {
                riverPts.forEachIndexed { idx, pt ->
                    if (idx == 0) moveTo(pt.x, pt.y) else lineTo(pt.x, pt.y)
                }
            }
            drawPath(riverPath, color = riverColor.copy(alpha = 0.28f), style = Stroke(width = 14f * zoomFactor))
            drawPath(riverPath, color = riverColor, style = Stroke(width = 6.5f * zoomFactor))

            // Draw cadastral parcel polygons & farm markers
            projects.forEach { proj ->
                val boundary = SeedData.CADASTRE_DATA[proj.id]?.coordinates
                    ?: Calculators.generateParcelPolygon(proj.gpsCoords.lat, proj.gpsCoords.lng)
                val center = toScreen(proj.gpsCoords.lat, proj.gpsCoords.lng)
                val isSelected = proj.id == selectedId
                val isInvested = proj.id in investedIds

                // Polygon exaggerated slightly for visibility when zoomed out
                val polyPts = boundary.map { coord ->
                    val dLat = (coord.lat - proj.gpsCoords.lat) * (4.0 / zoomFactor)
                    val dLng = (coord.lng - proj.gpsCoords.lng) * (4.0 / zoomFactor)
                    toScreen(proj.gpsCoords.lat + dLat, proj.gpsCoords.lng + dLng)
                }
                val polyPath = Path().apply {
                    polyPts.forEachIndexed { i, pt ->
                        if (i == 0) moveTo(pt.x, pt.y) else lineTo(pt.x, pt.y)
                    }
                    close()
                }
                val fillC = if (isInvested) Amber400.copy(alpha = 0.25f) else Emerald500.copy(alpha = 0.25f)
                val strokeC = if (isSelected) Color.White else if (isInvested) Amber400 else Emerald500
                drawPath(polyPath, color = fillC)
                drawPath(polyPath, color = strokeC, style = Stroke(width = if (isSelected) 3.5f else 2f))

                // Pin halo & circle
                if (isSelected) {
                    drawCircle(color = Emerald500.copy(alpha = 0.3f), radius = 28f, center = center)
                }
                drawCircle(color = Color.White, radius = if (isSelected) 13f else 10f, center = center)
                drawCircle(
                    color = if (isInvested) Amber400 else Emerald600,
                    radius = if (isSelected) 9f else 7f,
                    center = center
                )

                drawIntoCanvas { canvas ->
                    val paint = Paint().apply {
                        isAntiAlias = true
                        color = labelPaintColor
                        textSize = 27f
                        typeface = Typeface.DEFAULT_BOLD
                    }
                    canvas.nativeCanvas.drawText(proj.region.substringBefore(","), center.x + 16f, center.y + 8f, paint)
                }
            }
        }

        // Top Overlay Title + Legend + Zoom Controls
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
                        Icon(Icons.Filled.Layers, contentDescription = null, tint = Emerald300, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("${projects.size} parcelles actives", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
                Surface(shape = RoundedCornerShape(8.dp), color = Slate900.copy(alpha = 0.8f)) {
                    Text("⭐ Mes parts · 📍 Dispo", color = Color(0xFFE2E8F0), fontSize = 10.sp, modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp))
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                MapControlChip(Icons.Filled.ZoomIn) { onZoomChange((zoomFactor + 0.35f).coerceAtMost(3.5f)) }
                MapControlChip(Icons.Filled.ZoomOut) { onZoomChange((zoomFactor - 0.35f).coerceAtLeast(0.85f)) }
                MapControlChip(Icons.Filled.MyLocation) { onZoomChange(1f); onPanChange(Offset.Zero) }
                MapControlChip(if (isFullscreenMode) Icons.Filled.FullscreenExit else Icons.Filled.Fullscreen) { onToggleFullscreen() }
            }
        }

        // Quick-tap overlay selector at bottom of canvas
        Row(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(10.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            projects.forEach { proj ->
                val act = proj.id == selectedId
                val isInv = proj.id in investedIds
                Surface(
                    shape = CircleShape,
                    color = if (act) Emerald600 else Slate900.copy(alpha = 0.85f),
                    border = BorderStroke(1.dp, if (isInv) Amber400 else Emerald500.copy(alpha = 0.5f)),
                    modifier = Modifier.clickable { onSelectProject(proj) }
                ) {
                    Text(
                        "${if (isInv) "⭐" else "📍"} ${proj.region.substringAfter("de ").substringBefore(",")}",
                        color = Color.White,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun MapControlChip(icon: androidx.compose.ui.graphics.vector.ImageVector, onClick: () -> Unit) {
    Surface(
        shape = CircleShape,
        color = Slate900.copy(alpha = 0.9f),
        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.18f)),
        modifier = Modifier.size(34.dp).clickable { onClick() }
    ) {
        Box(contentAlignment = Alignment.Center) {
            Icon(icon, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
        }
    }
}
