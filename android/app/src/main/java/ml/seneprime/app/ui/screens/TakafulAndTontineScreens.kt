package ml.seneprime.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Handshake
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.EmergencyContact
import ml.seneprime.app.model.PersistedAppState
import ml.seneprime.app.model.TontineCircle
import ml.seneprime.app.model.TontineParticipant
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald300
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Emerald950
import ml.seneprime.app.ui.theme.Rose600
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.tr
import kotlin.math.min
import kotlin.math.roundToLong

@Composable
fun TakafulScreen(
    takafulFundTotal: Long,
    roleTab: String,
    simCapital: Long,
    faqOpen: Int?,
    formatCurrency: (Long) -> String,
    onContribute: (Long) -> Unit,
    onSelectRoleTab: (String) -> Unit,
    onChangeSimCapital: (Long) -> Unit,
    onToggleFaq: (Int) -> Unit
) {
    var donationText by remember { mutableStateOf("10000") }
    val cotisationSim = (simCapital * 0.05).roundToLong()
    val coveredCap = (simCapital * 0.85).roundToLong()

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // Reserve Fund Hero
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.linearGradient(listOf(Emerald950, Slate900)))
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Shield, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("FONDS DE RÉSERVE TAKAFUL (TABARRU')", "TAKAFUL RESERVE FUND (TABARRU')"), color = Emerald300, fontWeight = FontWeight.Black, fontSize = 11.sp)
                }
                Text(
                    text = formatCurrency(takafulFundTotal),
                    color = Color.White,
                    fontWeight = FontWeight.Black,
                    fontFamily = FontFamily.Monospace,
                    fontSize = 26.sp
                )
                Text(
                    tr(
                        "Caisse mutuelle de solidarité agricole 100% conforme à la Charia (zéro Riba). Protège coopératives et investisseurs contre la sécheresse ou aléas climatiques majeurs.",
                        "100% Sharia-compliant mutual agricultural solidarity fund (zero Riba). Protects farming cooperatives and investors against severe droughts and weather shocks."
                    ),
                    color = Color(0xFFD1FAE5),
                    fontSize = 12.sp
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = donationText,
                        onValueChange = { v -> donationText = v.filter { it.isDigit() } },
                        label = { Text("Contribution (FCFA)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = Color.White,
                            unfocusedTextColor = Color.White,
                            cursorColor = Amber400,
                            focusedBorderColor = Emerald300,
                            unfocusedBorderColor = Emerald300.copy(alpha = 0.45f),
                            focusedLabelColor = Emerald300,
                            unfocusedLabelColor = Emerald300
                        ),
                        modifier = Modifier.weight(1f)
                    )
                    Button(
                        onClick = {
                            val amt = donationText.toLongOrNull() ?: 5000L
                            if (amt > 0) onContribute(amt)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Amber400, contentColor = Slate950),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.heightIn(min = 50.dp)
                    ) {
                        Text("Contribuer", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                }
            }
        }

        // 3 Role Tabs
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("investor" to "Investisseur", "farmer" to "Agriculteur", "tontine" to "Tontine").forEach { (k, lbl) ->
                val act = roleTab == k
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (act) Emerald600 else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, if (act) Emerald600 else MaterialTheme.colorScheme.outline),
                    modifier = Modifier.weight(1f).clickable { onSelectRoleTab(k) }
                ) {
                    Text(
                        lbl,
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        color = if (act) Color.White else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(vertical = 10.dp).fillMaxWidth(),
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        val steps = when (roleTab) {
            "farmer" -> listOf(
                "1. Protection Récolte" to "En cas de déficit pluviométrique vérifié par satellite NDVI, le fonds verse une indemnité de survie.",
                "2. Aucune Pénalité Usuraire" to "Aucun intérêt de retard n'est facturé à la coopérative en difficulté climatique.",
                "3. Reprise Accompagnée" to "Fourniture prioritaire de semences de cycle court sur le cycle suivant."
            )
            "tontine" -> listOf(
                "1. Sécurisation du Tour" to "Si un membre subit un sinistre majeur justifié, le Tabarru' couvre sa mensualité.",
                "2. Caution Préservée" to "Les garants familiaux et co-membres sont protégés contre les chocs involontaires.",
                "3. Continuité des Intrants" to "La livraison d'engrais et de motopompes ne subit aucune rupture."
            )
            else -> listOf(
                "1. Allocation Tabarru' (5%)" to "Une quote-part solidaire de 5% des gains nets alimente la réserve collective.",
                "2. Bouclier Capital" to "En cas de sinistre agricole avéré, le capital engagé est garanti jusqu'à 85% via le fonds + nantissement.",
                "3. Excédent Redistribué" to "S'il n'y a pas de sinistre en fin d'exercice, le surplus profite aux œuvres rurales et réserves."
            )
        }

        steps.forEach { (title, desc) ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = Emerald600)
                    Text(desc, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }

        // Coverage Simulator
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Simulateur de Couverture Takaful", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Capital engagé :", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(formatCurrency(simCapital), fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace)
                }
                Slider(
                    value = simCapital.toFloat(),
                    onValueChange = { onChangeSimCapital(it.roundToLong()) },
                    valueRange = 25_000f..2_000_000f,
                    colors = SliderDefaults.colors(thumbColor = Emerald600, activeTrackColor = Emerald600)
                )
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Part Tabarru' (5%) :", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(formatCurrency(cotisationSim), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = Amber400)
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Couverture Maximale (85%) :", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Text(formatCurrency(coveredCap), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, color = Emerald600)
                }
            }
        }

        // Matrix Comparison
        Surface(
            shape = RoundedCornerShape(18.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Takaful Halal vs Assurance Classique", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                CompareRow("Intérêts (Riba) & Aléa", "0% · Interdit", "Présents")
                HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                CompareRow("Propriété des Fonds", "Caisse Mutuelle", "Assureur Privé")
                HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                CompareRow("Surplus Annuel", "Solidarité Rurale", "Dividende Actionnaires")
            }
        }

        // FAQ
        Text("Questions Fréquentes Takaful", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
        val faqs = listOf(
            "Le Takaful SenePrime est-il certifié Halal ?" to "Oui, le mécanisme repose sur le don solidaire (Tabarru') et l'agence sans intérêt (Wakala), conformes aux standards AAOIFI.",
            "Comment sont déclenchées les indemnisations climatiques ?" to "Par croisement des données satellites Sentinel-2 NDVI, pluviométrie régionale et constat d'expert agronome.",
            "Puis-je contribuer librement au fonds ?" to "Oui, tout utilisateur peut abonder le fonds à tout moment pour renforcer la résilience des coopératives maliennes.",
            "Est-ce inclus dans chaque campagne ?" to "Oui, chaque projet agricole inclut l'encadrement Takaful sans démarche supplémentaire."
        )
        faqs.forEachIndexed { idx, (q, a) ->
            val open = faqOpen == idx
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth().clickable { onToggleFaq(idx) }
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(q, fontWeight = FontWeight.Bold, fontSize = 12.sp, modifier = Modifier.weight(1f))
                        Icon(if (open) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore, contentDescription = null)
                    }
                    if (open) {
                        Text(a, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}

@Composable
private fun CompareRow(crit: String, tak: String, conv: String) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(crit, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1.2f))
        Text(tak, fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = Emerald600, modifier = Modifier.weight(1f))
        Text(conv, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
    }
}

@Composable
fun TontineScreen(
    persisted: PersistedAppState,
    isUserEligible: Boolean,
    formatCurrency: (Long) -> String,
    onNavigate: (AppTab) -> Unit,
    onUpdateCircles: (List<TontineCircle>) -> Unit,
    onShowToast: (String) -> Unit
) {
    val circles = persisted.tontineCircles
    var inspectCircle by remember { mutableStateOf<TontineCircle?>(null) }

    // Create circle form state
    var newName by remember { mutableStateOf("") }
    var newRegion by remember { mutableStateOf("Sikasso") }
    var newMonthly by remember { mutableStateOf("25000") }
    var newIntrants by remember { mutableStateOf("") }

    val draftParticipants = remember { mutableStateListOf<TontineParticipant>() }
    var pName by remember { mutableStateOf("") }
    var pPhone by remember { mutableStateOf("") }
    var pDoc by remember { mutableStateOf("") }
    var gName by remember { mutableStateOf("") }
    var gRel by remember { mutableStateOf("Épouse / Conjoint(e)") }
    var gPhone by remember { mutableStateOf("") }
    var formError by remember { mutableStateOf<String?>(null) }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // Header
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.linearGradient(listOf(Slate900, Emerald950)))
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Handshake, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("TONTINE HALAL & ACHAT D'INTRANTS", "HALAL TONTINE & GROUP INPUTS"), color = Emerald300, fontWeight = FontWeight.Black, fontSize = 11.sp)
                }
                Text(tr("Cercles Solidaires à 0% d'Intérêt (Qard Hasan)", "0% Interest Solidarity Circles (Qard Hasan)"), color = Color.White, fontWeight = FontWeight.Black, fontSize = 19.sp)
                Text(tr("Mutualisez les cotisations pour financer semences, engrais bio et pompes solaires avec garants familiaux vérifiés.", "Pool contributions to finance certified seeds, organic inputs, and solar pumps with verified family guarantors."), color = Color(0xFFD1FAE5), fontSize = 12.sp)
            }
        }

        // KYC Eligibility Gate
        if (!isUserEligible) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.errorContainer,
                border = BorderStroke(1.dp, Rose600.copy(alpha = 0.4f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Lock, contentDescription = null, tint = Rose600, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Dossier KYC & Garant Requis", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = MaterialTheme.colorScheme.onErrorContainer)
                    }
                    Text(
                        "Complétez votre profil (Identité, Téléphone OTP et Contact Garant Familial) et obtenez l'approbation pour rejoindre ou créer un cercle.",
                        fontSize = 11.sp,
                        color = MaterialTheme.colorScheme.onErrorContainer
                    )
                    Button(
                        onClick = { onNavigate(AppTab.PROFILE) },
                        colors = ButtonDefaults.buttonColors(containerColor = Rose600),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.heightIn(min = 44.dp)
                    ) {
                        Text("Compléter mon Profil KYC", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 3 Halal Pillars (uniform height)
        Row(
            modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            HalalMiniCard("0% Riba", "Sans intérêt", Modifier.weight(1f).fillMaxHeight())
            HalalMiniCard("Ujrah 2.5%", "Frais réels", Modifier.weight(1f).fillMaxHeight())
            HalalMiniCard("Garant", "Caution KYC", Modifier.weight(1f).fillMaxHeight())
        }

        Text("Cercles Actifs (${circles.size})", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)

        circles.forEach { circle ->
            val joined = circle.participants.any { it.name.equals(persisted.userName, ignoreCase = true) }
            val progress = (circle.currentTurn.toFloat() / circle.totalMembers.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(circle.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            Text("${circle.region} · Organisateur : ${circle.creatorName}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Surface(shape = CircleShape, color = MaterialTheme.colorScheme.primaryContainer) {
                            Text(
                                circle.status,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onPrimaryContainer,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    }

                    Text("Objet : ${circle.targetIntrants}", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.primary)

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Cotisation : ${formatCurrency(circle.monthlyContribution)}/mois", fontSize = 11.sp, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold)
                        Text("Tour ${circle.currentTurn}/${circle.totalMembers}", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                    }
                    LinearProgressIndicator(
                        progress = { progress },
                        modifier = Modifier.fillMaxWidth().height(7.dp).clip(CircleShape),
                        color = Emerald600,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                    Text("Prochain bénéficiaire : ${circle.nextBeneficiary}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        OutlinedButton(
                            onClick = { inspectCircle = circle },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Icon(Icons.Filled.People, contentDescription = null, modifier = Modifier.size(14.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                "Voir ${circle.participants.size} membres",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        Button(
                            onClick = {
                                if (!isUserEligible) {
                                    onShowToast("Profil KYC & Garant familial requis.")
                                    onNavigate(AppTab.PROFILE)
                                    return@Button
                                }
                                if (joined) {
                                    onShowToast("Vous êtes déjà membre de ${circle.name}.")
                                    return@Button
                                }
                                val newMember = TontineParticipant(
                                    id = "p-${System.currentTimeMillis()}",
                                    name = persisted.userName,
                                    phone = persisted.userPhone,
                                    docId = persisted.userDocId,
                                    emergencyContact = EmergencyContact(persisted.emergencyName, persisted.emergencyRelation, persisted.emergencyPhone),
                                    isVerified = true,
                                    cautionPaid = true,
                                    roleTurn = circle.participants.size + 1
                                )
                                val updated = circles.map { c ->
                                    if (c.id == circle.id) {
                                        c.copy(
                                            participants = c.participants + newMember,
                                            totalMembers = maxOf(c.totalMembers, c.participants.size + 1)
                                        )
                                    } else c
                                }
                                onUpdateCircles(updated)
                                onShowToast("Adhésion confirmée à ${circle.name} !")
                            },
                            enabled = !joined,
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Text(if (joined) "Inscrit ✓" else "Rejoindre", fontSize = 11.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                        }
                    }
                }
            }
        }

        // Create New Circle Form
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Créer un Nouveau Cercle Solidaire", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                OutlinedTextField(
                    value = newName,
                    onValueChange = { newName = it },
                    label = { Text("Nom du Cercle (ex: Coopérative Kati)") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedTextField(
                        value = newRegion,
                        onValueChange = { newRegion = it },
                        label = { Text("Région") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = newMonthly,
                        onValueChange = { v -> newMonthly = v.filter { it.isDigit() } },
                        label = { Text("Mensualité (FCFA)") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    )
                }
                OutlinedTextField(
                    value = newIntrants,
                    onValueChange = { newIntrants = it },
                    label = { Text("Intrants ciblés (Semences, Motopompe...)") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                Text("Ajouter des Participants (${draftParticipants.size} prêts)", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(
                        onClick = {
                            val preset = persisted.platformUsers.firstOrNull { u -> draftParticipants.none { it.name == u.name } }
                            if (preset != null) {
                                draftParticipants.add(
                                    TontineParticipant(
                                        id = "p-${System.currentTimeMillis()}",
                                        name = preset.name,
                                        phone = preset.phone,
                                        docId = preset.docNumber,
                                        emergencyContact = EmergencyContact("Famille ${preset.name.substringBefore(" ")}", "Proche Parent", "+223 66 10 20 30"),
                                        isVerified = preset.phoneVerified,
                                        cautionPaid = true,
                                        roleTurn = draftParticipants.size + 1
                                    )
                                )
                            } else {
                                onShowToast("Tous les membres vérifiés démo sont déjà ajoutés.")
                            }
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.heightIn(min = 42.dp)
                    ) {
                        Icon(Icons.Filled.Add, contentDescription = null, modifier = Modifier.size(14.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Membre Vérifié", fontSize = 11.sp)
                    }
                }

                // Custom participant with required guarantor
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedTextField(value = pName, onValueChange = { pName = it }, label = { Text("Nom participant") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.weight(1f))
                    OutlinedTextField(value = pPhone, onValueChange = { pPhone = it }, label = { Text("Tél (+223...)") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedTextField(value = pDoc, onValueChange = { pDoc = it }, label = { Text("N° CNI/Passeport") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.weight(1f))
                    OutlinedTextField(value = gName, onValueChange = { gName = it }, label = { Text("Nom Garant") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedTextField(value = gRel, onValueChange = { gRel = it }, label = { Text("Lien familial") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.weight(1f))
                    OutlinedTextField(value = gPhone, onValueChange = { gPhone = it }, label = { Text("Tél Garant") }, singleLine = true, shape = RoundedCornerShape(14.dp), modifier = Modifier.weight(1f))
                }
                Button(
                    onClick = {
                        if (pName.trim().length < 2 || pPhone.trim().length < 6 || gName.trim().length < 2 || gPhone.trim().length < 6) {
                            formError = "Participant et garant familial complet requis."
                            return@Button
                        }
                        formError = null
                        draftParticipants.add(
                            TontineParticipant(
                                id = "p-${System.currentTimeMillis()}",
                                name = pName.trim(),
                                phone = pPhone.trim(),
                                docId = pDoc.ifBlank { "CNI-ML-EN-COURS" },
                                emergencyContact = EmergencyContact(gName.trim(), gRel.trim(), gPhone.trim()),
                                isVerified = true,
                                cautionPaid = true,
                                roleTurn = draftParticipants.size + 1
                            )
                        )
                        pName = ""; pPhone = ""; pDoc = ""; gName = ""; gPhone = ""
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Slate900),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.heightIn(min = 44.dp)
                ) {
                    Text("+ Ajouter ce Participant", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }

                if (formError != null) Text(formError!!, color = Rose600, fontSize = 11.sp)

                Button(
                    onClick = {
                        if (!isUserEligible) {
                            onShowToast("Profil KYC complet requis pour créer un cercle.")
                            return@Button
                        }
                        if (newName.trim().length < 3 || newIntrants.trim().length < 3) {
                            formError = "Renseignez le nom du cercle et les intrants."
                            return@Button
                        }
                        val creator = TontineParticipant(
                            id = "p-creator-${System.currentTimeMillis()}",
                            name = persisted.userName,
                            phone = persisted.userPhone,
                            docId = persisted.userDocId,
                            emergencyContact = EmergencyContact(persisted.emergencyName, persisted.emergencyRelation, persisted.emergencyPhone),
                            isVerified = true,
                            cautionPaid = true,
                            roleTurn = 1
                        )
                        val allMembers = (listOf(creator) + draftParticipants).mapIndexed { i, m -> m.copy(roleTurn = i + 1) }
                        val created = TontineCircle(
                            id = "ton-${System.currentTimeMillis()}",
                            name = newName.trim(),
                            region = newRegion.trim().ifBlank { "Mali" },
                            monthlyContribution = maxOf(5000L, newMonthly.toLongOrNull() ?: 25_000L),
                            totalMembers = maxOf(allMembers.size, 5),
                            currentTurn = 1,
                            targetIntrants = newIntrants.trim(),
                            status = "Recrutement Ouvert",
                            nextBeneficiary = persisted.userName,
                            creatorName = persisted.userName,
                            participants = allMembers
                        )
                        onUpdateCircles(listOf(created) + circles)
                        newName = ""; newIntrants = ""; draftParticipants.clear()
                        onShowToast("Cercle Tontine \"${created.name}\" publié !")
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
                ) {
                    Text("Publier le Cercle Tontine", fontWeight = FontWeight.Black, fontSize = 12.sp)
                }
            }
        }
    }

    inspectCircle?.let { circle ->
        Dialog(onDismissRequest = { inspectCircle = null }, properties = DialogProperties(usePlatformDefaultWidth = false)) {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                modifier = Modifier.fillMaxWidth().heightIn(max = 640.dp).padding(16.dp).imePadding()
            ) {
                Column(modifier = Modifier.verticalScroll(rememberScrollState()).padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(circle.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            Text("${circle.participants.size} membres vérifiés & cautionnés", fontSize = 11.sp, color = Emerald600)
                        }
                        IconButton(onClick = { inspectCircle = null }) { Icon(Icons.Filled.Close, contentDescription = "Fermer") }
                    }
                    circle.participants.forEach { p ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Column(modifier = Modifier.fillMaxWidth().padding(10.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text("Tour #${p.roleTurn} · ${p.name}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                    Icon(Icons.Filled.VerifiedUser, contentDescription = null, tint = Emerald600, modifier = Modifier.size(14.dp))
                                }
                                Text("${p.phone} · ${p.docId}", fontSize = 10.sp, fontFamily = FontFamily.Monospace, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text("Garant (${p.emergencyContact.relation}) : ${p.emergencyContact.name} · ${p.emergencyContact.phone}", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun HalalMiniCard(title: String, sub: String, modifier: Modifier) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        modifier = modifier
    ) {
        Column(
            modifier = Modifier.padding(10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(title, fontWeight = FontWeight.Black, fontSize = 13.sp, color = MaterialTheme.colorScheme.primary, maxLines = 1)
            Text(sub, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center, maxLines = 1)
        }
    }
}
