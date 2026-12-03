package ml.seneprime.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Gavel
import androidx.compose.material.icons.filled.Handshake
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import ml.seneprime.app.R
import ml.seneprime.app.model.AppTab
import ml.seneprime.app.model.CurrencyCode
import ml.seneprime.app.model.Project
import ml.seneprime.app.ui.components.ProfitabilitySimulatorCard
import ml.seneprime.app.ui.theme.Amber400
import ml.seneprime.app.ui.theme.Emerald300
import ml.seneprime.app.ui.theme.Emerald500
import ml.seneprime.app.ui.theme.Emerald600
import ml.seneprime.app.ui.theme.Emerald700
import ml.seneprime.app.ui.theme.Emerald900
import ml.seneprime.app.ui.theme.Emerald950
import ml.seneprime.app.ui.theme.Slate900
import ml.seneprime.app.ui.theme.Slate950
import ml.seneprime.app.util.AppStrings

@Composable
fun ConceptScreen(
    projects: List<Project>,
    currency: CurrencyCode,
    dict: AppStrings.Dict,
    formatCurrency: (Long) -> String,
    onSelectCurrency: (CurrencyCode) -> Unit,
    onNavigate: (AppTab) -> Unit,
    onSimulateInvest: (String, Int) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        // Hero Card
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(24.dp))
                .background(Brush.linearGradient(listOf(Emerald950, Emerald900, Slate900)))
                .border(1.dp, Emerald500.copy(alpha = 0.28f), RoundedCornerShape(24.dp))
                .padding(18.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(13.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(50.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color.White)
                            .border(2.dp, Emerald500.copy(alpha = 0.45f), RoundedCornerShape(14.dp))
                            .padding(2.dp)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.logo_seneprime),
                            contentDescription = "SenePrime ML",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(11.dp))
                        )
                    }
                    Surface(
                        shape = CircleShape,
                        color = Emerald500.copy(alpha = 0.16f),
                        border = BorderStroke(1.dp, Emerald500.copy(alpha = 0.4f)),
                        modifier = Modifier.weight(1f, fill = false)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Filled.Star, contentDescription = null, tint = Amber400, modifier = Modifier.size(13.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = dict.heroBadge,
                                color = Emerald300,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }

                Text(
                    text = dict.heroTitle,
                    color = Color.White,
                    fontSize = 22.sp,
                    lineHeight = 28.sp,
                    fontWeight = FontWeight.Black
                )

                Text(
                    text = dict.heroDesc,
                    color = Color(0xFFD1FAE5),
                    fontSize = 13.sp,
                    lineHeight = 19.sp
                )

                // Uniform Equal-Height 2x2 Quick Action Tiles
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        HeroTileButton(
                            title = dict.tileProjects,
                            subtitle = dict.tileProjectsSub,
                            containerColor = Emerald600,
                            contentColor = Color.White,
                            subColor = Color(0xFFD1FAE5),
                            icon = Icons.Filled.TrendingUp,
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                            onClick = { onNavigate(AppTab.DISCOVER) }
                        )
                        HeroTileButton(
                            title = dict.tileTakaful,
                            subtitle = dict.tileTakafulSub,
                            containerColor = Color.White.copy(alpha = 0.12f),
                            contentColor = Color.White,
                            subColor = Emerald300,
                            icon = Icons.Filled.Shield,
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                            onClick = { onNavigate(AppTab.TAKAFUL) }
                        )
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        HeroTileButton(
                            title = dict.tileSecondary,
                            subtitle = dict.tileSecondarySub,
                            containerColor = Amber400,
                            contentColor = Slate950,
                            subColor = Color(0xFF451A03),
                            icon = Icons.Filled.SwapHoriz,
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                            onClick = { onNavigate(AppTab.SECONDARY) }
                        )
                        HeroTileButton(
                            title = dict.tileTontine,
                            subtitle = dict.tileTontineSub,
                            containerColor = Color.White.copy(alpha = 0.12f),
                            contentColor = Color.White,
                            subColor = Emerald300,
                            icon = Icons.Filled.Handshake,
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                            onClick = { onNavigate(AppTab.TONTINE) }
                        )
                    }
                }
            }
        }

        // Diaspora Mode Card
        Surface(
            shape = RoundedCornerShape(22.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            shadowElevation = 2.dp,
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = MaterialTheme.colorScheme.primaryContainer
                    ) {
                        Icon(
                            Icons.Filled.Public,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(8.dp).size(18.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = dict.diasporaCardTag.uppercase(),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Black,
                        color = MaterialTheme.colorScheme.primary
                    )
                }

                Text(
                    text = dict.diasporaCardTitle,
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = dict.diasporaCardDesc,
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Text(
                    text = dict.selectCurrency,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(
                        CurrencyCode.XOF to "FCFA",
                        CurrencyCode.EUR to "EUR (€)",
                        CurrencyCode.USD to "USD ($)"
                    ).forEach { (code, label) ->
                        val active = currency == code
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (active) Emerald700 else MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, if (active) Emerald700 else MaterialTheme.colorScheme.outline),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 42.dp)
                                .clickable { onSelectCurrency(code) }
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = label,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (active) Color.White else MaterialTheme.colorScheme.onSurface,
                                    textAlign = TextAlign.Center,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }

                Button(
                    onClick = { onNavigate(AppTab.DIASPORA) },
                    colors = ButtonDefaults.buttonColors(containerColor = Slate900),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 46.dp)
                ) {
                    Text(dict.exploreDiaspora, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Spacer(modifier = Modifier.width(6.dp))
                    Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = Color.White, modifier = Modifier.size(16.dp))
                }

                OutlinedButton(
                    onClick = { onNavigate(AppTab.COMPLIANCE) },
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 44.dp)
                ) {
                    Icon(Icons.Filled.Gavel, contentDescription = null, tint = Emerald600, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(dict.governanceOhada, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                }
            }
        }

        // Uniform Equal-Height 2x2 KPI Cards
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                KpiCard("${projects.size}", dict.kpiProjects, Emerald600, Modifier.weight(1f).fillMaxHeight())
                KpiCard("100%", dict.kpiSharia, Color(0xFF0EA5E9), Modifier.weight(1f).fillMaxHeight())
            }
            Row(
                modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Max),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                KpiCard("0% Frais", dict.kpiDiaspora, Amber400, Modifier.weight(1f).fillMaxHeight())
                KpiCard("Notarié", dict.kpiEscrow, MaterialTheme.colorScheme.primary, Modifier.weight(1f).fillMaxHeight())
            }
        }

        // Interactive Profitability Simulator
        ProfitabilitySimulatorCard(
            projects = projects,
            formatCurrency = formatCurrency,
            onSelectInvestment = onSimulateInvest
        )
    }
}

@Composable
private fun HeroTileButton(
    title: String,
    subtitle: String,
    containerColor: Color,
    contentColor: Color,
    subColor: Color,
    icon: ImageVector,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = containerColor,
        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.16f)),
        modifier = modifier.clickable { onClick() }
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(icon, contentDescription = null, tint = contentColor, modifier = Modifier.size(18.dp))
                Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, tint = contentColor.copy(alpha = 0.85f), modifier = Modifier.size(14.dp))
            }
            Spacer(modifier = Modifier.height(6.dp))
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    title,
                    color = contentColor,
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 13.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    subtitle,
                    color = subColor,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

@Composable
private fun KpiCard(value: String, label: String, accent: Color, modifier: Modifier = Modifier) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        modifier = modifier
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(
                text = value,
                fontSize = 19.sp,
                fontWeight = FontWeight.Black,
                fontFamily = FontFamily.Monospace,
                color = accent,
                maxLines = 1
            )
            Text(
                text = label,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
