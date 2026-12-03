package ml.seneprime.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ml.seneprime.app.model.AdminSubTab
import ml.seneprime.app.model.ChatMessage
import ml.seneprime.app.model.GpsCoords
import ml.seneprime.app.model.ManagerInfo
import ml.seneprime.app.model.Milestone
import ml.seneprime.app.model.PersistedAppState
import ml.seneprime.app.model.Project
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Rose600
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.Formatters

@Composable
fun ChatScreen(
    projects: List<Project>,
    activeProject: Project,
    messages: List<ChatMessage>,
    loading: Boolean,
    onSelectProject: (Project) -> Unit,
    onSendMessage: (String) -> Unit
) {
    var inputText by remember { mutableStateOf("") }

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        // Active Manager Header
        Surface(shape = RoundedCornerShape(20.dp), color = Slate900) {
            Column(modifier = Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Chat, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Messagerie Directe Gérant Terrain", color = Color.White, fontWeight = FontWeight.Black, fontSize = 16.sp)
                }
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    projects.forEach { proj ->
                        val act = proj.id == activeProject.id
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (act) Emerald600 else Color.White.copy(alpha = 0.1f),
                            modifier = Modifier.clickable { onSelectProject(proj) }
                        ) {
                            Text(
                                "${proj.manager.name} (${proj.region.substringAfter("de ").substringBefore(",")})",
                                color = Color.White,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }
                    }
                }
                Text(
                    "Interlocuteur : ${activeProject.manager.name} · ${activeProject.manager.role} · ${activeProject.manager.phone}",
                    color = Color(0xFFA7F3D0),
                    fontSize = 11.sp
                )
            }
        }

        // Messages
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                messages.forEach { m ->
                    val isUser = m.role == "user"
                    Box(
                        modifier = Modifier.fillMaxWidth(),
                        contentAlignment = if (isUser) Alignment.CenterEnd else Alignment.CenterStart
                    ) {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = if (isUser) Emerald600 else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.fillMaxWidth(0.86f)
                        ) {
                            Text(
                                text = m.text,
                                color = if (isUser) Color.White else MaterialTheme.colorScheme.onSurface,
                                fontSize = 12.sp,
                                modifier = Modifier.padding(12.dp)
                            )
                        }
                    }
                }
                if (loading) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        CircularProgressIndicator(modifier = Modifier.size(14.dp), strokeWidth = 2.dp, color = Emerald600)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("${activeProject.manager.name} rédige...", fontSize = 11.sp, color = Emerald600)
                    }
                }

                // Quick Prompts
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf(
                        "Quelles garanties OHADA ?",
                        "Prochain jalon & récolte ?",
                        "Protection Takaful Halal ?"
                    ).forEach { prompt ->
                        Surface(
                            shape = CircleShape,
                            color = MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier.clickable { onSendMessage(prompt) }
                        ) {
                            Text(prompt, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp))
                        }
                    }
                }

                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = inputText,
                        onValueChange = { inputText = it },
                        placeholder = { Text("Posez votre question...", fontSize = 12.sp) },
                        singleLine = true,
                        shape = RoundedCornerShape(22.dp),
                        modifier = Modifier.weight(1f)
                    )
                    Surface(
                        shape = CircleShape,
                        color = Emerald600,
                        modifier = Modifier.size(48.dp).clickable {
                            if (inputText.isNotBlank()) {
                                onSendMessage(inputText)
                                inputText = ""
                            }
                        }
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Envoyer", tint = Color.White, modifier = Modifier.size(19.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ProfileScreen(
    persisted: PersistedAppState,
    isUserEligible: Boolean,
    onOpenOtpModal: () -> Unit,
    onUpdateFields: (
        role: String?, name: String?, email: String?, phone: String?, entity: String?,
        docId: String?, docRccm: String?, eName: String?, eRel: String?, ePhone: String?
    ) -> Unit,
    onSubmitKyc: () -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        // Header Badge
        Surface(shape = RoundedCornerShape(22.dp), color = Emerald900) {
            Column(modifier = Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Person, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Mon Profil KYC & Garant Familial", color = Color.White, fontWeight = FontWeight.Black, fontSize = 17.sp)
                }
                Text("Statut du dossier : ${persisted.userApprovalStatus}", color = Amber400, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Text(
                    if (isUserEligible) "✓ Éligible Investissements, Marché Secondaire & Tontine Halal" else "⚠️ Complétez les champs requis pour débloquer la Tontine.",
                    color = Color(0xFFD1FAE5),
                    fontSize = 11.sp
                )
            }
        }

        // Form Card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Type de Compte :", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    listOf("Investisseur", "Promoteur").forEach { role ->
                        val act = persisted.userRole == role
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (act) Emerald600 else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.weight(1f).heightIn(min = 42.dp).clickable {
                                onUpdateFields(role, null, null, null, null, null, null, null, null, null)
                            }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(role, color = if (act) Color.White else MaterialTheme.colorScheme.onSurface, fontWeight = FontWeight.Bold, fontSize = 12.sp, textAlign = TextAlign.Center)
                            }
                        }
                    }
                }

                OutlinedTextField(
                    value = persisted.userName,
                    onValueChange = { onUpdateFields(null, it, null, null, null, null, null, null, null, null) },
                    label = { Text("Nom Complet") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = persisted.userEmail,
                    onValueChange = { onUpdateFields(null, null, it, null, null, null, null, null, null, null) },
                    label = { Text("Adresse Email") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                // Phone & OTP Trigger
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(
                        value = persisted.userPhone,
                        onValueChange = { onUpdateFields(null, null, null, it, null, null, null, null, null, null) },
                        label = { Text("Tél (${persisted.userPhoneCountry.substringBefore(" ")})") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    )
                    Button(
                        onClick = onOpenOtpModal,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (persisted.userPhoneVerified) Emerald700 else Amber400,
                            contentColor = if (persisted.userPhoneVerified) Color.White else Slate950
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.heightIn(min = 50.dp)
                    ) {
                        Icon(Icons.Filled.PhoneAndroid, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(if (persisted.userPhoneVerified) "OTP ✓" else "Vérifier", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }

                OutlinedTextField(
                    value = persisted.userEntity,
                    onValueChange = { onUpdateFields(null, null, null, null, it, null, null, null, null, null) },
                    label = { Text("Entité / Résidence") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = persisted.userDocId,
                    onValueChange = { onUpdateFields(null, null, null, null, null, it, null, null, null, null) },
                    label = { Text("N° Pièce d'Identité (CNI / Passeport)") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                if (persisted.userRole == "Promoteur") {
                    OutlinedTextField(
                        value = persisted.userDocRccm,
                        onValueChange = { onUpdateFields(null, null, null, null, null, null, it, null, null, null) },
                        label = { Text("N° RCCM Entreprise / Coopérative") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                Text("Garant Familial (Obligatoire Tontine)", fontWeight = FontWeight.ExtraBold, fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                OutlinedTextField(
                    value = persisted.emergencyName,
                    onValueChange = { onUpdateFields(null, null, null, null, null, null, null, it, null, null) },
                    label = { Text("Nom du Garant") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = persisted.emergencyRelation,
                        onValueChange = { onUpdateFields(null, null, null, null, null, null, null, null, it, null) },
                        label = { Text("Lien familial") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = persisted.emergencyPhone,
                        onValueChange = { onUpdateFields(null, null, null, null, null, null, null, null, null, it) },
                        label = { Text("Tél Garant") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    )
                }

                Button(
                    onClick = onSubmitKyc,
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
                ) {
                    Text("Enregistrer & Soumettre pour Agrément KYC", fontWeight = FontWeight.Black, fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable
fun AdminScreen(
    persisted: PersistedAppState,
    formatCurrency: (Long) -> String,
    onApproveApp: (String) -> Unit,
    onVerifyUserPhone: (String) -> Unit,
    onApproveUser: (String) -> Unit,
    onAddProject: (Project) -> Unit,
    onResetDemo: () -> Unit,
    onShowToast: (String) -> Unit
) {
    var subTab by remember { mutableStateOf(AdminSubTab.OVERVIEW) }

    // New Project Form
    var npName by remember { mutableStateOf("") }
    var npCat by remember { mutableStateOf("Agriculture") }
    var npRegion by remember { mutableStateOf("Région de Ségou, Mali") }
    var npCost by remember { mutableStateOf("10000000") }
    var npSharePrice by remember { mutableStateOf("25000") }
    var npRoi by remember { mutableStateOf("21.0") }
    var npGuarantee by remember { mutableStateOf("Hypothèque Rurale & Séquestre Notarié") }

    val totalCapitalEngaged = persisted.investments.sumOf { it.investedAmount }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Surface(shape = RoundedCornerShape(22.dp), color = Slate900) {
            Column(modifier = Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Settings, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Supervision Super Admin OHADA", color = Color.White, fontWeight = FontWeight.Black, fontSize = 17.sp)
                }
                Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(
                        AdminSubTab.OVERVIEW to "Vue d'ensemble",
                        AdminSubTab.PROJECTS to "Projets (${persisted.projects.size})",
                        AdminSubTab.COMPLIANCE to "Soumissions (${persisted.submittedApplications.size})",
                        AdminSubTab.NEW to "+ Nouveau Projet",
                        AdminSubTab.USERS to "Utilisateurs & KYC (${persisted.platformUsers.size})"
                    ).forEach { (tab, lbl) ->
                        val act = subTab == tab
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (act) Emerald600 else Color.White.copy(alpha = 0.12f),
                            modifier = Modifier.clickable { subTab = tab }
                        ) {
                            Text(lbl, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                        }
                    }
                }
            }
        }

        when (subTab) {
            AdminSubTab.OVERVIEW -> {
                Row(modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    AdminStat("${persisted.projects.size}", "Projets Actifs", Modifier.weight(1f).fillMaxHeight())
                    AdminStat(formatCurrency(totalCapitalEngaged), "Capital Suivi", Modifier.weight(1f).fillMaxHeight())
                }
                Row(modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    AdminStat("${persisted.platformUsers.size}", "Comptes KYC", Modifier.weight(1f).fillMaxHeight())
                    AdminStat("${persisted.tontineCircles.size}", "Cercles Tontine", Modifier.weight(1f).fillMaxHeight())
                }
                OutlinedButton(
                    onClick = onResetDemo,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 46.dp)
                ) {
                    Icon(Icons.Filled.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Réinitialiser Toutes les Données Démo", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }

            AdminSubTab.PROJECTS -> {
                persisted.projects.forEach { p ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Image(
                                painter = painterResource(id = Formatters.resolveDrawable(p.imageKey)),
                                contentDescription = p.name,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.size(54.dp).clip(RoundedCornerShape(10.dp))
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(p.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Text("${p.fundedShares}/${p.totalShares} parts · +${p.expectedRoi}% · ${p.status}", fontSize = 11.sp, color = Emerald600)
                            }
                        }
                    }
                }
            }

            AdminSubTab.COMPLIANCE -> {
                persisted.submittedApplications.forEach { app ->
                    val validated = app.status == "Conforme & Validé"
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(app.name, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                            Text("${app.entity} · ${app.region} · ${formatCurrency(app.cost)}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("Garantie : ${app.guarantee}", fontSize = 11.sp)
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(app.status, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = if (validated) Emerald600 else Amber400)
                                Button(
                                    onClick = { onApproveApp(app.id) },
                                    enabled = !validated,
                                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text(if (validated) "Validé ✓" else "Approuver Dossier", fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
            }

            AdminSubTab.NEW -> {
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Publier une Nouvelle Campagne Agricole", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                        OutlinedTextField(value = npName, onValueChange = { npName = it }, label = { Text("Titre du projet") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = npCat, onValueChange = { npCat = it }, label = { Text("Filière (Agriculture, Aviculture...)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = npRegion, onValueChange = { npRegion = it }, label = { Text("Région au Mali") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(value = npCost, onValueChange = { v -> npCost = v.filter { it.isDigit() } }, label = { Text("Montant Total") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                            OutlinedTextField(value = npSharePrice, onValueChange = { v -> npSharePrice = v.filter { it.isDigit() } }, label = { Text("Prix Part") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), singleLine = true, modifier = Modifier.weight(1f))
                        }
                        OutlinedTextField(value = npRoi, onValueChange = { npRoi = it }, label = { Text("ROI (%)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = npGuarantee, onValueChange = { npGuarantee = it }, label = { Text("Garantie Notariée") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        Button(
                            onClick = {
                                if (npName.trim().length < 3) {
                                    onShowToast("Saisissez un titre de projet valide.")
                                    return@Button
                                }
                                val costVal = (npCost.toLongOrNull() ?: 10_000_000L).coerceAtLeast(500_000L)
                                val sp = (npSharePrice.toLongOrNull() ?: 25_000L).coerceAtLeast(5_000L)
                                val created = Project(
                                    id = "proj-${System.currentTimeMillis()}",
                                    name = npName.trim(),
                                    category = npCat.trim().ifBlank { "Agriculture" },
                                    location = npRegion.trim(),
                                    region = npRegion.trim(),
                                    totalCost = costVal,
                                    sharePrice = sp,
                                    totalShares = (costVal / sp).toInt().coerceAtLeast(10),
                                    fundedShares = 0,
                                    expectedRoi = npRoi.toDoubleOrNull() ?: 20.0,
                                    durationMonths = 6,
                                    riskLevel = "Modéré",
                                    status = "Financement Ouvert",
                                    description = "Campagne agricole certifiée par le Comité OHADA SenePrime ML.",
                                    imageKey = "office_niger_rice",
                                    gpsCoords = GpsCoords(13.44, -6.26),
                                    manager = ManagerInfo("Fatoumata Traoré", "Directrice Agronome", "+223 65 43 21 09", "contact@seneprime.ml"),
                                    milestones = listOf(Milestone("Mise en place & Préparation Parcelle", "Mois 1", true, "office_niger_rice")),
                                    investorCount = 1,
                                    guaranteeType = npGuarantee.trim(),
                                    eligibleEntity = "Coopérative Partenaire Agréée"
                                )
                                onAddProject(created)
                                npName = ""
                                onShowToast("Projet \"${created.name}\" publié sur le catalogue !")
                                subTab = AdminSubTab.PROJECTS
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Publier Maintenant", fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }
                }
            }

            AdminSubTab.USERS -> {
                persisted.platformUsers.forEach { u ->
                    val approved = u.status == "Vérifié & Approuvé"
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("${u.name} (${u.role})", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                                Icon(Icons.Filled.VerifiedUser, contentDescription = null, tint = if (approved) Emerald600 else Amber400, modifier = Modifier.size(16.dp))
                            }
                            Text("${u.entity} · ${u.docNumber}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("${u.phone} (${u.phoneCountry}) · OTP: ${if (u.phoneVerified) "Certifié ✓" else "En attente"}", fontSize = 11.sp, fontFamily = FontFamily.Monospace)
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                if (!u.phoneVerified) {
                                    OutlinedButton(onClick = { onVerifyUserPhone(u.id) }, shape = RoundedCornerShape(10.dp)) {
                                        Text("Valider OTP", fontSize = 11.sp)
                                    }
                                }
                                if (!approved) {
                                    Button(onClick = { onApproveUser(u.id) }, colors = ButtonDefaults.buttonColors(containerColor = Emerald600), shape = RoundedCornerShape(10.dp)) {
                                        Text("Approuver KYC", fontSize = 11.sp)
                                    }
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
private fun AdminStat(value: String, label: String, modifier: Modifier) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(
                value,
                fontWeight = FontWeight.Black,
                fontFamily = FontFamily.Monospace,
                fontSize = 14.sp,
                color = MaterialTheme.colorScheme.primary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
        }
    }
}
