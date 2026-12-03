package ml.seneprime.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.CreditCard
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Error
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Navigation
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import kotlinx.coroutines.delay
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.CertificateData
import ml.seneprime.app.model.FeasibilityAnalysis
import ml.seneprime.app.model.PaymentMethod
import ml.seneprime.app.model.Project
import ml.seneprime.app.ui.theme.Amber300
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald300
import ml.seneprime.app.ui.theme.Emerald500
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Emerald950
import ml.seneprime.app.ui.theme.Rose600
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.Calculators
import ml.seneprime.app.util.Formatters
import ml.seneprime.app.util.PdfCertificateGenerator
import kotlin.math.max
import kotlin.random.Random

@Composable
fun ProjectDetailDialog(
    project: Project,
    feasibilityData: FeasibilityAnalysis?,
    loadingFeasibility: Boolean,
    onDismiss: () -> Unit,
    onUploadMilestonePhoto: (String, Int, String) -> Unit,
    onLocateOnMap: (Project) -> Unit,
    onOpenInvest: (Project) -> Unit
) {
    val isFullyFunded = project.fundedShares >= project.totalShares
    val selectedPhotos = remember(project.id) { mutableStateMapOf<Int, String>() }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 680.dp)
                .padding(14.dp)
                .imePadding()
        ) {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top
                ) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Surface(shape = CircleShape, color = MaterialTheme.colorScheme.primaryContainer) {
                            Text(
                                "${project.category} · ${project.region}",
                                color = Emerald600,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                        Text(project.name, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = MaterialTheme.colorScheme.onSurface)
                        Text("Porteur : ${project.eligibleEntity}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Filled.Close, contentDescription = "Fermer")
                    }
                }

                Box(modifier = Modifier.fillMaxWidth().height(190.dp).clip(RoundedCornerShape(18.dp))) {
                    Image(
                        painter = painterResource(id = Formatters.resolveDrawable(project.imageKey)),
                        contentDescription = project.name,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxWidth().height(190.dp)
                    )
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Emerald600,
                        modifier = Modifier.align(Alignment.TopEnd).padding(10.dp)
                    ) {
                        Text(
                            "+${project.expectedRoi}% ROI",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontFamily = FontFamily.Monospace,
                            fontSize = 11.sp,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = Color.White.copy(alpha = 0.94f),
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(10.dp)
                            .clickable {
                                onDismiss()
                                onLocateOnMap(project)
                            }
                    ) {
                        Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Navigation, contentDescription = null, tint = Emerald700, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(5.dp))
                            Text("Localiser sur Carte GPS", color = Slate900, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                    }
                }

                // Legal Guarantee
                Surface(shape = RoundedCornerShape(16.dp), color = Emerald900) {
                    Column(modifier = Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Shield, contentDescription = null, tint = Emerald300, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("GARANTIE LÉGALE OFFERTE", color = Emerald300, fontWeight = FontWeight.Bold, fontSize = 10.sp)
                        }
                        Text(project.guaranteeType, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    }
                }

                // Feasibility Audit
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = Slate900,
                    border = BorderStroke(1.dp, Emerald500.copy(alpha = 0.35f))
                ) {
                    Column(modifier = Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.Star, contentDescription = null, tint = Amber400, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Audit de Faisabilité Agro-Économique", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                            }
                            if (feasibilityData != null) {
                                Surface(shape = CircleShape, color = Emerald500.copy(alpha = 0.2f)) {
                                    Text(
                                        "${feasibilityData.financialViabilityScore}/100",
                                        color = Emerald300,
                                        fontWeight = FontWeight.Bold,
                                        fontFamily = FontFamily.Monospace,
                                        fontSize = 11.sp,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                    )
                                }
                            }
                        }
                        if (loadingFeasibility) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                CircularProgressIndicator(modifier = Modifier.size(16.dp), color = Emerald300, strokeWidth = 2.dp)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("Analyse OHADA & climatique en cours...", color = Emerald300, fontSize = 11.sp)
                            }
                        } else if (feasibilityData != null) {
                            Text("• Marché : ${feasibilityData.marketDemand}", color = Color(0xFFE2E8F0), fontSize = 11.sp)
                            Text("• Climat & NDVI : ${feasibilityData.climaticRisk}", color = Color(0xFFE2E8F0), fontSize = 11.sp)
                            Surface(shape = RoundedCornerShape(10.dp), color = Emerald950) {
                                Text(
                                    "Avis Expert : ${feasibilityData.expertRecommendation}",
                                    color = Emerald300,
                                    fontSize = 11.sp,
                                    modifier = Modifier.padding(10.dp)
                                )
                            }
                        }
                    }
                }

                // Drone Timelapse
                ParcelTimelapseCard(projectId = project.id)

                // Milestone Photo Updater
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.CameraAlt, contentDescription = null, tint = Emerald600, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Suivi Visuel de Progression (Jalons)", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        }
                        project.milestones.forEachIndexed { idx, m ->
                            val chosenKey = selectedPhotos[idx] ?: project.imageKey
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surface,
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                            ) {
                                Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("${m.month} : ${m.title}", fontWeight = FontWeight.Bold, fontSize = 11.sp, modifier = Modifier.weight(1f))
                                        Surface(
                                            shape = CircleShape,
                                            color = if (m.completed) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.secondaryContainer
                                        ) {
                                            Text(
                                                if (m.completed) "Validé ✓" else "En attente",
                                                fontSize = 10.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (m.completed) Emerald600 else Color(0xFFB45309),
                                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                            )
                                        }
                                    }
                                    if (m.progressPhotoKey != null) {
                                        Image(
                                            painter = painterResource(id = Formatters.resolveDrawable(m.progressPhotoKey)),
                                            contentDescription = m.title,
                                            contentScale = ContentScale.Crop,
                                            modifier = Modifier.fillMaxWidth().height(100.dp).clip(RoundedCornerShape(8.dp))
                                        )
                                    }
                                    Row(
                                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        SeedData.MILESTONE_PHOTO_KEYS.forEach { key ->
                                            val act = chosenKey == key
                                            Surface(
                                                shape = RoundedCornerShape(8.dp),
                                                color = if (act) Emerald600 else MaterialTheme.colorScheme.surfaceVariant,
                                                modifier = Modifier.clickable { selectedPhotos[idx] = key }
                                            ) {
                                                Text(
                                                    Formatters.milestoneLabelForKey(key).substringAfter("Photo Étape "),
                                                    fontSize = 10.sp,
                                                    color = if (act) Color.White else MaterialTheme.colorScheme.onSurface,
                                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp)
                                                )
                                            }
                                        }
                                    }
                                    Button(
                                        onClick = { onUploadMilestonePhoto(project.id, idx, chosenKey) },
                                        colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                        shape = RoundedCornerShape(10.dp),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text("Valider & Mettre à jour ce jalon", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp)) {
                        Text("Fermer")
                    }
                    Button(
                        onClick = {
                            if (!isFullyFunded) {
                                onDismiss()
                                onOpenInvest(project)
                            }
                        },
                        enabled = !isFullyFunded,
                        colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text(if (isFullyFunded) "100% Financé" else "Investir")
                    }
                }
            }
        }
    }
}

@Composable
fun InvestDialog(
    project: Project,
    initialShares: Int,
    formatCurrency: (Long) -> String,
    onDismiss: () -> Unit,
    onProceedToPayment: (Project, Int) -> Unit
) {
    val remainingShares = max(0, project.totalShares - project.fundedShares)
    var sharesText by remember(project.id) { mutableStateOf(Calculators.clampPurchaseShares(initialShares, project).toString()) }
    var contractSigned by remember(project.id) { mutableStateOf(false) }
    val safeShares = Calculators.clampPurchaseShares(sharesText.toIntOrNull() ?: 1, project)

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 660.dp)
                .padding(14.dp)
                .imePadding()
        ) {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()).padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("${project.category} · ${project.region}", color = Emerald600, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        Text(project.name, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                    }
                    IconButton(onClick = onDismiss) { Icon(Icons.Filled.Close, contentDescription = "Fermer") }
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Surface(shape = RoundedCornerShape(12.dp), color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.weight(1f)) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("Prix d'une Part", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(formatCurrency(project.sharePrice), fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace)
                        }
                    }
                    Surface(shape = RoundedCornerShape(12.dp), color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.weight(1f)) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("ROI Cible", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("+${project.expectedRoi}% / ${project.durationMonths}m", fontWeight = FontWeight.Bold, color = Emerald600, fontFamily = FontFamily.Monospace)
                        }
                    }
                }

                Surface(shape = RoundedCornerShape(12.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                    Column(modifier = Modifier.fillMaxWidth().padding(12.dp)) {
                        Text("Garantie de ce Projet :", fontWeight = FontWeight.Bold, fontSize = 11.sp, color = MaterialTheme.colorScheme.onPrimaryContainer)
                        Text(project.guaranteeType, fontSize = 12.sp, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    }
                }

                if (remainingShares > 0) {
                    Text("Nombre de Parts à Acquérir (max $remainingShares dispo)", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        OutlinedTextField(
                            value = sharesText,
                            onValueChange = { v -> sharesText = v.filter { it.isDigit() } },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true,
                            modifier = Modifier.width(110.dp)
                        )
                        Column {
                            Text("Total à régler :", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(formatCurrency(safeShares * project.sharePrice), fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace, fontSize = 15.sp)
                        }
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                            .clickable { contractSigned = !contractSigned }
                            .padding(10.dp)
                    ) {
                        Checkbox(checked = contractSigned, onCheckedChange = { contractSigned = it })
                        Text(
                            "Je signe électroniquement et accepte les termes du contrat et de la garantie associée.",
                            fontSize = 11.sp
                        )
                    }
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedButton(onClick = onDismiss, modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp)) {
                        Text("Annuler")
                    }
                    if (remainingShares > 0) {
                        Button(
                            onClick = { onProceedToPayment(project, safeShares) },
                            enabled = contractSigned,
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            modifier = Modifier.weight(1.4f),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Filled.PhoneAndroid, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Payer (Wave / OM / CB)", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PaymentDialog(
    project: Project,
    shares: Int,
    formatCurrency: (Long) -> String,
    onDismiss: () -> Unit,
    onSuccess: (String, Int, Long) -> Unit
) {
    var method by remember { mutableStateOf(PaymentMethod.ORANGE_MONEY) }
    var phoneInput by remember { mutableStateOf("76 54 32 10") }
    var cardHolder by remember { mutableStateOf("Mamadou Coulibaly") }
    var cardNumber by remember { mutableStateOf("4242 •••• •••• 4242") }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var step by remember { mutableStateOf("input") } // input | push_sim | success
    var countdown by remember { mutableIntStateOf(3) }
    var txId by remember { mutableStateOf("") }

    val totalAmount = shares * project.sharePrice
    val savings = Calculators.calculateDiasporaSavings(totalAmount)

    LaunchedEffect(step) {
        if (step == "push_sim") {
            countdown = 3
            while (countdown > 0) {
                delay(1000)
                countdown -= 1
            }
            step = "success"
            onSuccess(project.id, shares, totalAmount)
        }
    }

    Dialog(onDismissRequest = { if (step != "push_sim") onDismiss() }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 680.dp)
                .padding(14.dp)
                .imePadding()
        ) {
            Column {
                // Header
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Brush.horizontalGradient(listOf(Emerald950, Slate900, Emerald900)))
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                        Icon(Icons.Filled.Lock, contentDescription = null, tint = Emerald300, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Column {
                            Text("Séquestre Notarié & Paiement", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                            Text("Conforme UEMOA & Garantie Bilatérale", color = Emerald300, fontSize = 10.sp)
                        }
                    }
                    if (step != "push_sim") {
                        IconButton(onClick = onDismiss) { Icon(Icons.Filled.Close, contentDescription = "Fermer", tint = Color.White) }
                    }
                }

                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()).padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    when (step) {
                        "input" -> {
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                            ) {
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text(project.name, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.weight(1f))
                                        Text("$shares part(s)", fontWeight = FontWeight.Bold, fontFamily = FontFamily.Monospace, color = Emerald600, fontSize = 12.sp)
                                    }
                                    HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                        Text("Total à régler :", fontSize = 12.sp)
                                        Text(formatCurrency(totalAmount), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, fontSize = 16.sp, color = Emerald600)
                                    }
                                }
                            }

                            Text("Sélectionnez votre moyen de paiement :", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            val options = listOf(
                                Triple(PaymentMethod.ORANGE_MONEY, "OM", "Orange Money Mali"),
                                Triple(PaymentMethod.WAVE, "🌊", "Wave Mali (0%)"),
                                Triple(PaymentMethod.MOOV, "MOOV", "Moov Money"),
                                Triple(PaymentMethod.CARD_SEPA, "CB", "Diaspora CB / SEPA")
                            )
                            options.chunked(2).forEach { pair ->
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    pair.forEach { (pm, tag, lbl) ->
                                        val selected = method == pm
                                        Surface(
                                            shape = RoundedCornerShape(14.dp),
                                            color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
                                            border = BorderStroke(if (selected) 2.dp else 1.dp, if (selected) Emerald600 else MaterialTheme.colorScheme.outline),
                                            modifier = Modifier
                                                .weight(1f)
                                                .clickable {
                                                    method = pm
                                                    errorMsg = null
                                                }
                                        ) {
                                            Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                                Text(tag, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Emerald600)
                                                Text(lbl, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                            }
                                        }
                                    }
                                }
                            }

                            if (method != PaymentMethod.CARD_SEPA) {
                                OutlinedTextField(
                                    value = phoneInput,
                                    onValueChange = { phoneInput = it; errorMsg = null },
                                    label = { Text("Numéro Mobile Money (+223)") },
                                    placeholder = { Text("76 54 32 10") },
                                    singleLine = true,
                                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                                    modifier = Modifier.fillMaxWidth()
                                )
                            } else {
                                OutlinedTextField(
                                    value = cardHolder,
                                    onValueChange = { cardHolder = it; errorMsg = null },
                                    label = { Text("Titulaire de la Carte") },
                                    singleLine = true,
                                    modifier = Modifier.fillMaxWidth()
                                )
                                OutlinedTextField(
                                    value = cardNumber,
                                    onValueChange = { cardNumber = it; errorMsg = null },
                                    label = { Text("Numéro Visa / Mastercard") },
                                    singleLine = true,
                                    modifier = Modifier.fillMaxWidth()
                                )
                                Text(
                                    "Avantage Diaspora : économisez environ ${savings.netSavedEur} € de frais de transfert.",
                                    fontSize = 11.sp,
                                    color = Emerald600,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }

                            if (errorMsg != null) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(MaterialTheme.colorScheme.errorContainer)
                                        .padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Filled.Error, contentDescription = null, tint = Rose600, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(errorMsg!!, fontSize = 11.sp, color = MaterialTheme.colorScheme.onErrorContainer)
                                }
                            }

                            Button(
                                onClick = {
                                    if (method != PaymentMethod.CARD_SEPA) {
                                        val (ok, _) = Calculators.validateMalianPhone(phoneInput)
                                        if (!ok) {
                                            errorMsg = "Numéro malien invalide (8 chiffres commençant par 5, 6, 7, 8 ou 9)."
                                            return@Button
                                        }
                                    } else {
                                        if (cardHolder.trim().length < 3 || cardNumber.trim().length < 8) {
                                            errorMsg = "Titulaire ou numéro de carte invalide."
                                            return@Button
                                        }
                                    }
                                    txId = "TXN-ML-${Random.nextInt(100000, 999999)}"
                                    step = "push_sim"
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(14.dp)
                            ) {
                                Text("Confirmer & Payer ${formatCurrency(totalAmount)}", fontWeight = FontWeight.ExtraBold)
                            }
                        }

                        "push_sim" -> {
                            Column(
                                modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                CircularProgressIndicator(color = Emerald600)
                                Text(
                                    if (method == PaymentMethod.CARD_SEPA) "Traitement 3D-Secure..." else "Notification USSD Push envoyée !",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 15.sp
                                )
                                Text(
                                    "Validation sécurisée dans ${countdown}s...",
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.Bold,
                                    color = Emerald600
                                )
                            }
                        }

                        "success" -> {
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = Emerald600, modifier = Modifier.size(48.dp))
                                Text("Souscription Enregistrée !", fontWeight = FontWeight.Black, fontSize = 17.sp)
                                Text(
                                    "Votre versement de ${formatCurrency(totalAmount)} est placé sous séquestre notarié et ajouté à votre portefeuille.",
                                    textAlign = TextAlign.Center,
                                    fontSize = 12.sp
                                )
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = MaterialTheme.colorScheme.surfaceVariant,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text("RÉFÉRENCE : $txId", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                        Text("SÉQUESTRE : NOTARIÉ UEMOA ✓", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 11.sp, color = Emerald600)
                                        Text("PARTS ACQUISES : $shares part(s)", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                    }
                                }
                                Button(
                                    onClick = onDismiss,
                                    colors = ButtonDefaults.buttonColors(containerColor = Slate900),
                                    modifier = Modifier.fillMaxWidth(),
                                    shape = RoundedCornerShape(14.dp)
                                ) {
                                    Text("Fermer & Voir Mon Portefeuille", color = Color.White, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PhoneOtpDialog(
    onDismiss: () -> Unit,
    onVerified: (String, String, String) -> Unit
) {
    val countries = listOf(
        "+33" to "France (+33)",
        "+1" to "USA / Canada (+1)",
        "+34" to "Espagne (+34)",
        "+39" to "Italie (+39)",
        "+32" to "Belgique (+32)",
        "+225" to "Côte d'Ivoire (+225)",
        "+221" to "Sénégal (+221)",
        "+223" to "Mali (+223)"
    )
    var selectedCountryIdx by remember { mutableIntStateOf(0) }
    var numberInput by remember { mutableStateOf("6 12 34 56 78") }
    var channel by remember { mutableStateOf("whatsapp") }
    var step by remember { mutableStateOf("input") }
    var generatedOtp by remember { mutableStateOf("584-291") }
    var otpInput by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 640.dp)
                .padding(14.dp)
                .imePadding()
        ) {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()).padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Certification Numéro OTP", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                    IconButton(onClick = onDismiss) { Icon(Icons.Filled.Close, contentDescription = "Fermer") }
                }

                if (step == "input") {
                    Text("Pays de Résidence & Indicatif :", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        countries.forEachIndexed { idx, (_, label) ->
                            val act = idx == selectedCountryIdx
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = if (act) Emerald600 else MaterialTheme.colorScheme.surfaceVariant,
                                modifier = Modifier.clickable { selectedCountryIdx = idx }
                            ) {
                                Text(
                                    label,
                                    fontSize = 11.sp,
                                    color = if (act) Color.White else MaterialTheme.colorScheme.onSurface,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = numberInput,
                        onValueChange = { numberInput = it; errorMsg = null },
                        label = { Text("Numéro (${countries[selectedCountryIdx].first})") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        listOf("whatsapp" to "WhatsApp OTP", "sms" to "SMS GSM").forEach { (k, lbl) ->
                            val act = channel == k
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = if (act) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                                border = BorderStroke(if (act) 2.dp else 1.dp, if (act) Emerald600 else MaterialTheme.colorScheme.outline),
                                modifier = Modifier.weight(1f).clickable { channel = k }
                            ) {
                                Text(lbl, fontWeight = FontWeight.Bold, fontSize = 11.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(10.dp))
                            }
                        }
                    }

                    if (errorMsg != null) Text(errorMsg!!, color = Rose600, fontSize = 11.sp)

                    Button(
                        onClick = {
                            if (numberInput.replace(" ", "").length < 6) {
                                errorMsg = "Saisissez un numéro valide."
                                return@Button
                            }
                            val rnd = Random.nextInt(100000, 999999).toString()
                            generatedOtp = "${rnd.substring(0, 3)}-${rnd.substring(3)}"
                            otpInput = ""
                            errorMsg = null
                            step = "otp_sent"
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Envoyer le Code OTP", fontWeight = FontWeight.Bold)
                    }
                } else {
                    Surface(shape = RoundedCornerShape(12.dp), color = MaterialTheme.colorScheme.primaryContainer) {
                        Column(modifier = Modifier.fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Code expédié au ${countries[selectedCountryIdx].first} $numberInput", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text("Code démo : $generatedOtp", fontFamily = FontFamily.Monospace, fontSize = 12.sp)
                                Button(
                                    onClick = { otpInput = generatedOtp },
                                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600)
                                ) {
                                    Text("Insérer", fontSize = 11.sp)
                                }
                            }
                        }
                    }

                    OutlinedTextField(
                        value = otpInput,
                        onValueChange = { otpInput = it; errorMsg = null },
                        label = { Text("Saisir le Code OTP (ex: 584-291)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    if (errorMsg != null) Text(errorMsg!!, color = Rose600, fontSize = 11.sp)

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        OutlinedButton(onClick = { step = "input" }, modifier = Modifier.weight(1f)) {
                            Text("Corriger", fontSize = 12.sp)
                        }
                        Button(
                            onClick = {
                                if (otpInput.replace("-", "") != generatedOtp.replace("-", "")) {
                                    errorMsg = "Code OTP incorrect."
                                    return@Button
                                }
                                val (code, label) = countries[selectedCountryIdx]
                                val methodLbl = if (channel == "whatsapp") "WhatsApp Business OTP" else "SMS International"
                                onVerified("$code $numberInput", label, methodLbl)
                                onDismiss()
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            modifier = Modifier.weight(1.4f)
                        ) {
                            Text("Valider & Certifier", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CertificatePreviewDialog(
    data: CertificateData,
    formatCurrency: (Long) -> String,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    Dialog(onDismissRequest = onDismiss, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Surface(
            shape = RoundedCornerShape(24.dp),
            color = Color.White,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(max = 680.dp)
                .padding(14.dp)
        ) {
            Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                Row(
                    modifier = Modifier.fillMaxWidth().background(Slate900).padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.WorkspacePremium, contentDescription = null, tint = Amber400)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Certificat d'Actionnariat", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                    }
                    IconButton(onClick = onDismiss) { Icon(Icons.Filled.Close, contentDescription = "Fermer", tint = Color.White) }
                }

                // Paper Frame
                Column(
                    modifier = Modifier
                        .padding(14.dp)
                        .border(3.dp, Emerald700.copy(alpha = 0.7f), RoundedCornerShape(14.dp))
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        "RÉPUBLIQUE DU MALI · MINISTÈRE DE L'AGRICULTURE",
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF64748B),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Text(
                        "CERTIFICAT D'ACTIONNARIAT FONCIER",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Black,
                        color = Slate900,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Text(
                        "Titre Authentifié N° ${data.certificateNumber}",
                        fontSize = 11.sp,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        color = Emerald700,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFF8FAFC), border = BorderStroke(1.dp, Color(0xFFE2E8F0))) {
                        Column(modifier = Modifier.fillMaxWidth().padding(10.dp)) {
                            Text("Investisseur Certifié : ${data.investorName}", fontWeight = FontWeight.Bold, color = Slate900, fontSize = 12.sp)
                            Text("Pièce ID : ${data.investorDocId} · Émis le ${data.date}", fontSize = 11.sp, fontFamily = FontFamily.Monospace, color = Color(0xFF475569))
                        }
                    }

                    Surface(shape = RoundedCornerShape(10.dp), color = Color(0xFFECFDF5), border = BorderStroke(1.dp, Color(0xFFA7F3D0))) {
                        Column(modifier = Modifier.fillMaxWidth().padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(data.projectName, fontWeight = FontWeight.Black, color = Color(0xFF064E3B), fontSize = 13.sp)
                            Text("${data.projectRegion} · Cadastre : ${data.cadastralRef}", fontSize = 11.sp, color = Emerald700)
                            Text(
                                "${data.shares} Part(s) · ${formatCurrency(data.amountXof)} · ROI +${data.roiPercent}% (Échéance ${data.maturityDate})",
                                fontSize = 11.sp,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.Bold,
                                color = Slate900
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                            // QR Canvas
                            Canvas(modifier = Modifier.size(56.dp).border(1.dp, Color(0xFFCBD5E1))) {
                                val mat = PdfCertificateGenerator.QR_MATRIX
                                val cellW = size.width / mat.size
                                mat.forEachIndexed { r, row ->
                                    row.forEachIndexed { c, cell ->
                                        if (cell == 1) {
                                            drawRect(
                                                color = Color(0xFF0F172A),
                                                topLeft = Offset(c * cellW, r * cellW),
                                                size = Size(cellW, cellW)
                                            )
                                        }
                                    }
                                }
                            }
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Validation Cryptographique & Cadastre SenePrime", fontSize = 10.sp, color = Color(0xFF475569))
                        }

                        Box(
                            modifier = Modifier
                                .size(64.dp)
                                .border(2.dp, Color(0xFFD97706), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("SENEPRIME\nNOTARIÉ\nUEMOA", fontSize = 7.sp, fontWeight = FontWeight.Black, color = Color(0xFFB45309), textAlign = TextAlign.Center)
                        }
                    }
                }

                Button(
                    onClick = { PdfCertificateGenerator.generateAndSharePdf(context, data) },
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth().padding(14.dp)
                ) {
                    Icon(Icons.Filled.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Exporter & Partager Certificat PDF (A4 Officiel)", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
        }
    }
}
