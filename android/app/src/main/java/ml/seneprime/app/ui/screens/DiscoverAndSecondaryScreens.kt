package ml.seneprime.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Navigation
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ml.seneprime.app.data.SeedData
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.SecondaryListing
import ml.seneprime.app.model.ShopItem
import ml.seneprime.app.model.ShopOrder
import ml.seneprime.app.model.UserInvestment
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.AppStrings
import ml.seneprime.app.util.Formatters
import ml.seneprime.app.util.tr
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

@Composable
fun DiscoverScreen(
    projects: List<Project>,
    searchQuery: String,
    selectedCategory: String,
    dict: AppStrings.Dict,
    formatCurrency: (Long) -> String,
    onSearchChange: (String) -> Unit,
    onCategoryChange: (String) -> Unit,
    onOpenDetail: (Project) -> Unit,
    onOpenInvest: (Project) -> Unit,
    onLocateOnMap: (String) -> Unit
) {
    val categories = listOf("Tous", "Agriculture", "Aviculture", "Pisciculture", "Transformation")
    val filtered = projects.filter { p ->
        val catOk = selectedCategory == "Tous" || p.category == selectedCategory
        val q = searchQuery.trim().lowercase()
        val qOk = q.isEmpty() || p.name.lowercase().contains(q) || p.region.lowercase().contains(q) || p.location.lowercase().contains(q)
        catOk && qOk
    }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        // Search Input
        OutlinedTextField(
            value = searchQuery,
            onValueChange = onSearchChange,
            placeholder = { Text(dict.searchPlaceholder, fontSize = 13.sp) },
            leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
            trailingIcon = {
                if (searchQuery.isNotEmpty()) {
                    IconButton(onClick = { onSearchChange("") }) {
                        Icon(Icons.Filled.Close, contentDescription = dict.close)
                    }
                }
            },
            singleLine = true,
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        )

        // Category Chips
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            categories.forEach { cat ->
                val act = selectedCategory == cat
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = if (act) Emerald600 else MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, if (act) Emerald600 else MaterialTheme.colorScheme.outline),
                    modifier = Modifier.clickable { onCategoryChange(cat) }
                ) {
                    Text(
                        text = cat,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (act) Color.White else MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                    )
                }
            }
        }

        if (filtered.isEmpty()) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(28.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Filled.Eco, contentDescription = null, tint = Emerald600, modifier = Modifier.size(36.dp))
                    Text(dict.noResults, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Text(dict.tryOtherFilter, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        } else {
            filtered.forEach { proj ->
                val progressPct = ((proj.fundedShares.toDouble() / proj.totalShares.toDouble()) * 100.0).roundToInt().coerceIn(0, 100)
                val remainingShares = max(0, proj.totalShares - proj.fundedShares)
                val isFullyFunded = remainingShares == 0

                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    shadowElevation = 2.dp,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        Box(modifier = Modifier.fillMaxWidth().height(185.dp)) {
                            Image(
                                painter = painterResource(id = Formatters.resolveDrawable(proj.imageKey)),
                                contentDescription = proj.name,
                                contentScale = ContentScale.Crop,
                                modifier = Modifier.fillMaxWidth().height(185.dp)
                            )
                            Box(
                                modifier = Modifier
                                    .matchParentSize()
                                    .background(Brush.verticalGradient(listOf(Color.Transparent, Slate950.copy(alpha = 0.55f))))
                            )
                            Surface(
                                shape = CircleShape,
                                color = Color.White.copy(alpha = 0.94f),
                                modifier = Modifier.align(Alignment.TopStart).padding(10.dp)
                            ) {
                                Text(
                                    proj.category,
                                    color = Slate900,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 10.sp,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = Emerald600,
                                modifier = Modifier.align(Alignment.TopEnd).padding(10.dp)
                            ) {
                                Text(
                                    "+${proj.expectedRoi}% ROI",
                                    color = Color.White,
                                    fontWeight = FontWeight.Black,
                                    fontFamily = FontFamily.Monospace,
                                    fontSize = 11.sp,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                )
                            }
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = Slate950.copy(alpha = 0.85f),
                                modifier = Modifier.align(Alignment.BottomStart).padding(10.dp)
                            ) {
                                Text(
                                    text = if (isFullyFunded) "✓ " + tr("100% Financé", "100% Funded") else "$remainingShares " + tr("parts dispo", "shares left"),
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 10.sp,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }

                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Filled.LocationOn, contentDescription = null, tint = Emerald600, modifier = Modifier.size(13.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(proj.region, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Emerald600)
                                }
                                Text("${proj.investorCount} " + tr("investisseurs", "investors"), fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }

                            Text(proj.name, style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onSurface)
                            Text(proj.description, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2, overflow = TextOverflow.Ellipsis)

                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth().padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Icon(Icons.Filled.Shield, contentDescription = null, tint = Emerald600, modifier = Modifier.size(15.dp))
                                    Text(
                                        "Garantie : ${proj.guaranteeType}",
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurface,
                                        maxLines = 2
                                    )
                                }
                            }

                            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                    Text("${proj.fundedShares}/${proj.totalShares} parts", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                    Text("$progressPct%", fontSize = 11.sp, fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace, color = Emerald600)
                                }
                                LinearProgressIndicator(
                                    progress = { progressPct / 100f },
                                    modifier = Modifier.fillMaxWidth().height(8.dp).clip(CircleShape),
                                    color = if (isFullyFunded) Amber400 else Emerald600,
                                    trackColor = MaterialTheme.colorScheme.surfaceVariant
                                )
                            }

                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth().padding(10.dp),
                                    horizontalArrangement = Arrangement.SpaceAround
                                ) {
                                    MetaCol(tr("Part", "Share"), formatCurrency(proj.sharePrice))
                                    MetaCol(tr("Durée", "Term"), "${proj.durationMonths} " + tr("mois", "mo"))
                                    MetaCol(tr("Risque", "Risk"), proj.riskLevel)
                                }
                            }

                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedButton(
                                    onClick = { onOpenDetail(proj) },
                                    modifier = Modifier.weight(1f).heightIn(min = 44.dp),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Icon(Icons.Filled.Visibility, contentDescription = null, modifier = Modifier.size(15.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(dict.detailsAndPhotos, fontSize = 11.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                                Button(
                                    onClick = { if (!isFullyFunded) onOpenInvest(proj) },
                                    enabled = !isFullyFunded,
                                    colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                    modifier = Modifier.weight(1f).heightIn(min = 44.dp),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Icon(Icons.Filled.TrendingUp, contentDescription = null, modifier = Modifier.size(15.dp))
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Text(if (isFullyFunded) dict.funded100 else dict.invest, fontSize = 11.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }

                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.7f),
                                modifier = Modifier.fillMaxWidth().heightIn(min = 42.dp).clickable { onLocateOnMap(proj.id) }
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(Icons.Filled.Navigation, contentDescription = null, tint = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.size(14.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(dict.locateOnMaps, color = MaterialTheme.colorScheme.onPrimaryContainer, fontSize = 11.sp, fontWeight = FontWeight.Bold)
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
private fun MetaCol(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(label, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1)
        Text(value, fontSize = 12.sp, fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace, color = MaterialTheme.colorScheme.onSurface, maxLines = 1)
    }
}

@Composable
fun SecondaryMarketScreen(
    listings: List<SecondaryListing>,
    investments: List<UserInvestment>,
    formatCurrency: (Long) -> String,
    onBuyListing: (String) -> Unit,
    onSellShares: (String, Int, Long) -> Unit
) {
    var selectedInvId by remember(investments) { mutableStateOf(investments.firstOrNull()?.id ?: "") }
    val activeInv = investments.firstOrNull { it.id == selectedInvId } ?: investments.firstOrNull()
    var sharesToSellText by remember(activeInv?.id) { mutableStateOf("1") }
    var askingPriceText by remember(activeInv?.id) { mutableStateOf("24000") }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Slate900,
            border = BorderStroke(1.dp, Emerald600.copy(alpha = 0.4f))
        ) {
            Column(modifier = Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.SwapHoriz, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("Marché Secondaire & Liquidité", "Secondary Market & Liquidity"), color = Color.White, fontWeight = FontWeight.Black, fontSize = 18.sp)
                }
                Text(
                    tr("Rachetez des parts en cours de campagne ou publiez vos parts en cession avant échéance sous séquestre notarié.", "Acquire shares mid-campaign or list your shares for early exit under notary escrow."),
                    color = Color(0xFFCBD5E1),
                    fontSize = 12.sp
                )
            }
        }

        Text(tr("Offres de Parts Disponibles", "Available Share Listings") + " (${listings.size})", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)

        if (listings.isEmpty()) {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    "Aucune offre secondaire disponible pour le moment.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(20.dp)
                )
            }
        } else {
            listings.forEach { l ->
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(l.projectName, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, modifier = Modifier.weight(1f))
                            Surface(shape = CircleShape, color = MaterialTheme.colorScheme.primaryContainer) {
                                Text("${l.shares} part(s)", fontWeight = FontWeight.Bold, fontSize = 11.sp, color = MaterialTheme.colorScheme.onPrimaryContainer, modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp))
                            }
                        }
                        Text("Vendeur : ${l.sellerName} · ${l.region}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Column {
                                Text("${formatCurrency(l.pricePerShare)} / part", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                Text(formatCurrency(l.shares * l.pricePerShare), fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace, fontSize = 15.sp, color = Emerald600)
                            }
                            Button(
                                onClick = { onBuyListing(l.id) },
                                colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.heightIn(min = 44.dp)
                            ) {
                                Text("Racheter", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                        }
                    }
                }
            }
        }

        // Sell own shares form
        if (activeInv != null) {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Céder mes Parts en Portefeuille", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                    Text("Sélectionnez la ligne d'investissement :", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    investments.forEach { inv ->
                        val selected = inv.id == activeInv.id
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                            border = BorderStroke(1.dp, if (selected) Emerald600 else MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth().clickable { selectedInvId = inv.id }
                        ) {
                            Row(modifier = Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(inv.projectName, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurface, modifier = Modifier.weight(1f))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("${inv.shares} part(s)", fontSize = 11.sp, fontFamily = FontFamily.Monospace, color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = sharesToSellText,
                            onValueChange = { v -> sharesToSellText = v.filter { it.isDigit() } },
                            label = { Text("Parts (max ${activeInv.shares})") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = askingPriceText,
                            onValueChange = { v -> askingPriceText = v.filter { it.isDigit() } },
                            label = { Text("Prix/part") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Button(
                        onClick = {
                            val q = (sharesToSellText.toIntOrNull() ?: 1).coerceIn(1, activeInv.shares)
                            val p = max(5_000L, askingPriceText.toLongOrNull() ?: 20_000L)
                            onSellShares(activeInv.id, q, p)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Amber400, contentColor = Slate950),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().heightIn(min = 46.dp)
                    ) {
                        Text("Publier l'offre sur le Marché", fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}

@Composable
fun ShopScreen(
    orders: List<ShopOrder>,
    formatCurrency: (Long) -> String,
    onPlaceOrder: (ShopItem, Int, String) -> Unit
) {
    var deliveryMode by remember { mutableStateOf("Retrait Bamako") }
    val qtyMap = remember { mutableStateMapOf<String, Int>() }

    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = Emerald900
        ) {
            Column(modifier = Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.ShoppingCart, contentDescription = null, tint = Amber400)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(tr("Pré-commandes Fermes & Bio", "Farm & Organic Pre-Orders"), color = Color.White, fontWeight = FontWeight.Black, fontSize = 18.sp)
                }
                Text(tr("Achetez directement les récoltes de nos coopératives maliennes avant mise sur le marché.", "Buy harvests directly from Malian farming cooperatives ahead of harvest release."), color = Color(0xFFD1FAE5), fontSize = 12.sp)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Retrait Bamako", "Livraison Proche").forEach { mode ->
                        val act = deliveryMode == mode
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (act) Amber400 else Color.White.copy(alpha = 0.14f),
                            modifier = Modifier.clickable { deliveryMode = mode }
                        ) {
                            Text(
                                mode,
                                color = if (act) Slate950 else Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                            )
                        }
                    }
                }
            }
        }

        SeedData.INITIAL_SHOP_ITEMS.forEach { item ->
            val qty = qtyMap[item.id] ?: 1
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column {
                    Box(modifier = Modifier.fillMaxWidth().height(160.dp)) {
                        Image(
                            painter = painterResource(id = Formatters.resolveDrawable(item.imageKey)),
                            contentDescription = item.name,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxWidth().height(160.dp)
                        )
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .background(Brush.verticalGradient(listOf(Color.Transparent, Slate950.copy(alpha = 0.5f))))
                        )
                        Surface(
                            shape = CircleShape,
                            color = MaterialTheme.colorScheme.primaryContainer,
                            modifier = Modifier.align(Alignment.BottomStart).padding(10.dp)
                        ) {
                            Text(
                                item.unit,
                                color = MaterialTheme.colorScheme.onPrimaryContainer,
                                fontWeight = FontWeight.Bold,
                                fontSize = 10.sp,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(item.name, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                        Text("Fermier : ${item.projectName}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(formatCurrency(item.price), fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace, fontSize = 16.sp, color = MaterialTheme.colorScheme.primary)
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                IconButton(
                                    onClick = { qtyMap[item.id] = max(1, qty - 1) },
                                    modifier = Modifier.size(38.dp).clip(CircleShape).background(MaterialTheme.colorScheme.surfaceVariant)
                                ) {
                                    Icon(Icons.Filled.Remove, contentDescription = "Moins", modifier = Modifier.size(17.dp))
                                }
                                Text("$qty", fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace, fontSize = 15.sp)
                                IconButton(
                                    onClick = { qtyMap[item.id] = min(25, qty + 1) },
                                    modifier = Modifier.size(38.dp).clip(CircleShape).background(MaterialTheme.colorScheme.surfaceVariant)
                                ) {
                                    Icon(Icons.Filled.Add, contentDescription = "Plus", modifier = Modifier.size(17.dp))
                                }
                            }
                        }
                        Button(
                            onClick = { onPlaceOrder(item, qty, deliveryMode) },
                            colors = ButtonDefaults.buttonColors(containerColor = Emerald600),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth().heightIn(min = 46.dp)
                        ) {
                            Text("Pré-commander ($qty · ${formatCurrency(qty * item.price)})", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        if (orders.isNotEmpty()) {
            Text("Vos Pré-commandes Récentes (${orders.size})", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
            orders.forEach { o ->
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(modifier = Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${o.quantity} × ${o.itemName}", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            Text("${o.date} · ${o.deliveryMode}", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text(formatCurrency(o.totalAmount), fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Black, fontSize = 12.sp, color = Emerald600)
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = Emerald600, modifier = Modifier.size(12.dp))
                                Spacer(modifier = Modifier.width(3.dp))
                                Text(o.status, fontSize = 9.sp, color = Emerald600, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }
    }
}
