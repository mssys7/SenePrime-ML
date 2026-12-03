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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Gavel
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Navigation
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.CertificateData
import ml.seneprime.app.model.PersistedAppState
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.UserInvestment
import ml.seneprime.app.ui.components.CertificatePreviewDialog
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald300
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Emerald950
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.util.Calculators
import ml.seneprime.app.util.tr

@Composable
fun PortfolioScreen(
    persisted: PersistedAppState,
    formatCurrency: (Long) -> String,
    onNavigate: (AppTab) -> Unit,
    onLocateOnMap: (String) -> Unit
) {
    val investments = persisted.investments
    val projects = persisted.projects
    val totalInvested = investments.sumOf { it.investedAmount }
    val totalExpected = investments.sumOf { it.expectedReturn }
    val impact = Calculators.calculateImpactMetrics(totalInvested)

    var previewCert by remember { mutableStateOf<CertificateData?>(null) }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        // KPI Summary Cards
        Row(
            modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.weight(1f).fillMaxHeight()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(tr("Capital Engagé", "Invested Capital"), fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
                    Text(formatCurrency(totalInvested), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, color = MaterialTheme.colorScheme.onSurface)
                }
            }
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.weight(1f).fillMaxHeight()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(tr("Revenu Attendu", "Expected Payout"), fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
                    Text(formatCurrency(totalExpected), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis, color = Emerald600)
                }
            }
        }

        Surface(
            shape = RoundedCornerShape(18.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(tr("Liquidité Immédiate", "Instant Liquidity"), fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, fontWeight = FontWeight.Bold)
                    Text(tr("Marché Secondaire Ouvert", "Secondary Market Open"), fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                }
                Button(
                    onClick = { onNavigate(AppTab.SECONDARY) },
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Text(tr("Céder mes parts", "Sell shares"), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Rural & Eco Impact Panel
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(22.dp))
                .background(Brush.horizontalGradient(listOf(Emerald950, Slate900)))
                .padding(18.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Eco, contentDescription = null, tint = Emerald300)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("Impact Rural & Écologique Calculé", "Measured Rural & Eco Impact"), color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                }
                Row(modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ImpactBox("${impact.hectaresFinanced} Ha", tr("Terres Financées", "Hectares Funded"), Modifier.weight(1f).fillMaxHeight())
                    ImpactBox("${impact.ruralJobsCreated}", tr("Emplois Ruraux", "Rural Jobs"), Modifier.weight(1f).fillMaxHeight())
                }
                Row(modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ImpactBox("${impact.metricTonsProduced} T", tr("Récolte Estimée", "Est. Harvest"), Modifier.weight(1f).fillMaxHeight())
                    ImpactBox("-${impact.co2SavedKg} kg", tr("CO₂ Évité", "CO₂ Offset"), Modifier.weight(1f).fillMaxHeight())
                }
            }
        }

        Text(tr("Mes Participations Actives", "Active Holdings") + " (${investments.size})", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)

        if (investments.isEmpty()) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(Icons.Filled.AccountBalanceWallet, contentDescription = null, tint = Emerald600, modifier = Modifier.size(36.dp))
                    Text("Aucune souscription active.", fontWeight = FontWeight.Bold)
                    Button(onClick = { onNavigate(AppTab.DISCOVER) }, colors = ButtonDefaults.buttonColors(containerColor = Emerald600)) {
                        Text("Découvrir les Campagnes")
                    }
                }
            }
        } else {
            investments.forEach { inv ->
                val proj: Project? = projects.firstOrNull { it.id == inv.projectId }
                val cadastre = SeedData.CADASTRE_DATA[inv.projectId]
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Top) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(inv.projectName, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                Text("Souscrit le ${inv.date} · ${inv.shares} part(s)", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Surface(shape = CircleShape, color = MaterialTheme.colorScheme.primaryContainer) {
                                Text(inv.status, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp))
                            }
                        }

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("Engagé : ${formatCurrency(inv.investedAmount)}", fontFamily = FontFamily.Monospace, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            Text("Retour : ${formatCurrency(inv.expectedReturn)}", fontFamily = FontFamily.Monospace, fontSize = 12.sp, fontWeight = FontWeight.Black, color = MaterialTheme.colorScheme.primary)
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(
                                onClick = {
                                    previewCert = CertificateData(
                                        certificateNumber = "ML-2026-${inv.id.takeLast(4).uppercase()}",
                                        investorName = persisted.userName,
                                        investorDocId = persisted.userDocId,
                                        projectName = inv.projectName,
                                        projectRegion = proj?.region ?: "Mali",
                                        cadastralRef = cadastre?.cadastralRef ?: "ML-CAD-2026",
                                        shares = inv.shares,
                                        amountXof = inv.investedAmount,
                                        expectedReturnXof = inv.expectedReturn,
                                        roiPercent = proj?.expectedRoi ?: 20.0,
                                        date = inv.date,
                                        maturityDate = Calculators.addMonthsToIso(inv.date, proj?.durationMonths ?: 6),
                                        guaranteeType = proj?.guaranteeType ?: "Séquestre Notarié UEMOA",
                                        managerName = proj?.manager?.name ?: "Comité SenePrime"
                                    )
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Slate900),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                            ) {
                                Icon(Icons.Filled.WorkspacePremium, contentDescription = null, tint = Amber400, modifier = Modifier.size(15.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Certificat PDF", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                            OutlinedButton(
                                onClick = { onLocateOnMap(inv.projectId) },
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.heightIn(min = 44.dp)
                            ) {
                                Icon(Icons.Filled.Navigation, contentDescription = "GPS", modifier = Modifier.size(15.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("GPS", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }

    previewCert?.let { cert ->
        CertificatePreviewDialog(
            data = cert,
            formatCurrency = formatCurrency,
            onDismiss = { previewCert = null }
        )
    }
}

@Composable
private fun ImpactBox(value: String, label: String, modifier: Modifier) {
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = Color.White.copy(alpha = 0.08f),
        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.14f)),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(value, color = Amber400, fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, fontSize = 16.sp)
            Text(label, color = Color(0xFFD1FAE5), fontSize = 11.sp)
        }
    }
}

@Composable
fun DiasporaScreen(
    persisted: PersistedAppState,
    formatCurrency: (Long) -> String,
    onOpenOtpModal: () -> Unit,
    onSimulateInvest: (String, Int) -> Unit,
    onLocateOnMap: (String) -> Unit
) {
    val savings = Calculators.calculateDiasporaSavings(500_000L)
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.linearGradient(listOf(Emerald950, Emerald900)))
                .padding(20.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Public, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("ESPACE DIASPORA MALIENNE", "MALIAN DIASPORA HUB"), color = Amber400, fontWeight = FontWeight.Black, fontSize = 11.sp)
                }
                Text(tr("Investissez au Pays avec 0% de Frais de Transfert", "Invest Home with 0% Transfer Fees"), color = Color.White, fontWeight = FontWeight.Black, fontSize = 21.sp)
                Text(
                    tr(
                        "Économisez jusqu'à ${savings.netSavedEur} € (${formatCurrency(savings.traditionalFeesXof)}) sur un ticket de 500 000 FCFA comparé aux agences de transfert classiques.",
                        "Save up to €${savings.netSavedEur} (${formatCurrency(savings.traditionalFeesXof)}) per 500,000 FCFA ticket compared with traditional money transfer wires."
                    ),
                    color = Color(0xFFD1FAE5),
                    fontSize = 12.sp
                )
            }
        }

        // 3 Diaspora Benefits
        listOf(
            "Carte Internationale & SEPA Direct" to "Alimentez vos parts depuis Paris, New York, Madrid ou Montréal sans intermédiaire coûteux.",
            "Suivi Drone & Satellite en Direct" to "Inspectez l'avancement agronomique de votre parcelle sur le cadastre GPS sans prendre l'avion.",
            "Versement en FCFA ou Devises" to "Choisissez le réinvestissement automatique ou le virement des dividendes à l'échéance."
        ).forEach { (title, desc) ->
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(modifier = Modifier.padding(14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Icon(Icons.Filled.Star, contentDescription = null, tint = Emerald600, modifier = Modifier.size(18.dp))
                    Column {
                        Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        Text(desc, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }

        // OTP Protocol Card
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.PhoneAndroid, contentDescription = null, tint = Emerald600)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Protocole Certification WhatsApp / OTP Diaspora", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                }
                Text("Statut actuel : ${if (persisted.userPhoneVerified) "✓ ${persisted.userPhone} (${persisted.userPhoneCountry})" else "En attente de validation"}", fontSize = 12.sp, color = Emerald600, fontWeight = FontWeight.Bold)
                listOf(
                    "1. Sélectionnez votre pays (+33, +1, +34, +225, +221, +223...)",
                    "2. Réception instantanée du code OTP à 6 chiffres",
                    "3. Signature cryptographique liée à votre profil KYC",
                    "4. Accès complet aux cercles Tontine & rachats secondaires"
                ).forEach { step ->
                    Text(step, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Button(
                    onClick = onOpenOtpModal,
                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 46.dp)
                ) {
                    Text("Tester la Vérification OTP", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
        }

        // Two flagship Syndicates
        Row(
            modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.weight(1f).fillMaxHeight()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.SpaceBetween) {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Syndicat Sikasso", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        Text("+22.5% · Mangues Export", fontSize = 11.sp, color = Emerald600, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Button(
                        onClick = { onSimulateInvest("proj-1", 4) },
                        colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().heightIn(min = 42.dp)
                    ) {
                        Text("Rejoindre", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.weight(1f).fillMaxHeight()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.SpaceBetween) {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Office du Niger", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        Text("+18.0% · Riz Niono", fontSize = 11.sp, color = Emerald600, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    OutlinedButton(
                        onClick = { onLocateOnMap("proj-2") },
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth().heightIn(min = 42.dp)
                    ) {
                        Text("Parcelle GPS", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
fun ComplianceScreen() {
    val pillars = listOf(
        "Cadre Juridique OHADA" to "Toutes les participations sont encadrées par l'Acte Uniforme OHADA relatif au droit des sociétés commerciales et du GIE.",
        "Séquestre Notarié Cantonné" to "Les fonds ne transitent jamais sur un compte personnel. Ils restent bloqués chez le notaire partenaire à Bamako jusqu'à validation d'étape.",
        "Vérification Foncière & RCCM" to "Audit systématique du titre foncier, du bail rural (Office du Niger / Mairies) et de l'inscription au Registre du Commerce (RCCM).",
        "Charte Éthique & Charia (Halal)" to "Zéro taux d'intérêt fixe (Riba interdit). Partage réel des bénéfices (Mudarabah/Musharakah) et couverture mutuelle Takaful.",
        "Obligations KYC & LBC-FT BCEAO" to "Contrôle d'identité CNI/Passeport, numéro OTP vérifié et garant familial exigé avant toute participation aux cercles solidaires."
    )

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Surface(shape = RoundedCornerShape(22.dp), color = Slate900) {
            Column(modifier = Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Gavel, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("Conformité OHADA, BCEAO & Charia", "OHADA, BCEAO & Sharia Compliance"), color = Color.White, fontWeight = FontWeight.Black, fontSize = 17.sp)
                }
                Text(tr("Gouvernance juridique et transparence de SenePrime ML au Mali et dans la zone UEMOA.", "Legal governance and escrow transparency of SenePrime ML in Mali and WAEMU."), color = Color(0xFFCBD5E1), fontSize = 12.sp)
            }
        }

        pillars.forEach { (title, desc) ->
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(modifier = Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Icon(Icons.Filled.VerifiedUser, contentDescription = null, tint = Emerald600, modifier = Modifier.size(20.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(title, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                        Text(desc, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}
