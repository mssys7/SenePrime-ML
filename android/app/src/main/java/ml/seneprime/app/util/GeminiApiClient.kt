package ml.seneprime.app.util

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import ml.seneprime.app.BuildConfig
import ml.seneprime.app.model.ChatMessage
import ml.seneprime.app.model.FeasibilityAnalysis
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.TimelineStep
import java.net.HttpURLConnection
import java.net.URL

object GeminiApiClient {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    @Serializable
    private data class FeasibilityRequest(
        val projectName: String,
        val category: String,
        val location: String,
        val cost: Long,
        val expectedRoi: Double
    )

    @Serializable
    private data class FeasibilityTimelineDto(
        val title: String = "",
        val month: String = ""
    )

    @Serializable
    private data class FeasibilityResponse(
        val marketDemand: String = "",
        val climaticRisk: String = "",
        val operationalTimeline: List<FeasibilityTimelineDto> = emptyList(),
        val financialViabilityScore: Int = 85,
        val expertRecommendation: String = ""
    )

    @Serializable
    private data class ProjectContextDto(
        val name: String,
        val location: String,
        val category: String
    )

    @Serializable
    private data class HistoryItemDto(
        val role: String,
        val text: String
    )

    @Serializable
    private data class ChatRequest(
        val message: String,
        val projectContext: ProjectContextDto,
        val history: List<HistoryItemDto>
    )

    @Serializable
    private data class ChatResponse(
        val reply: String = ""
    )

    private fun baseUrl(): String = BuildConfig.API_BASE_URL.trimEnd('/')

    suspend fun fetchFeasibility(project: Project): FeasibilityAnalysis? = withContext(Dispatchers.IO) {
        val base = baseUrl()
        if (base.isBlank()) return@withContext null
        runCatching {
            val payload = json.encodeToString(
                FeasibilityRequest(
                    projectName = project.name,
                    category = project.category,
                    location = project.location,
                    cost = project.totalCost,
                    expectedRoi = project.expectedRoi
                )
            )
            val raw = postJson("$base/api/gemini/feasibility", payload) ?: return@withContext null
            val dto = json.decodeFromString<FeasibilityResponse>(raw)
            if (dto.marketDemand.isBlank() || dto.expertRecommendation.isBlank()) return@withContext null
            FeasibilityAnalysis(
                marketDemand = dto.marketDemand,
                climaticRisk = dto.climaticRisk,
                operationalTimeline = dto.operationalTimeline.map { TimelineStep(it.title, it.month) },
                financialViabilityScore = dto.financialViabilityScore.coerceIn(60, 99),
                expertRecommendation = dto.expertRecommendation
            )
        }.getOrNull()
    }

    suspend fun sendChat(
        project: Project,
        message: String,
        history: List<ChatMessage>
    ): String? = withContext(Dispatchers.IO) {
        val base = baseUrl()
        if (base.isBlank()) return@withContext null
        runCatching {
            val payload = json.encodeToString(
                ChatRequest(
                    message = message,
                    projectContext = ProjectContextDto(
                        name = project.name,
                        location = project.location,
                        category = project.category
                    ),
                    history = history.takeLast(8).map { HistoryItemDto(it.role, it.text) }
                )
            )
            val raw = postJson("$base/api/gemini/chat", payload) ?: return@withContext null
            val dto = json.decodeFromString<ChatResponse>(raw)
            dto.reply.takeIf { it.isNotBlank() }
        }.getOrNull()
    }

    private fun postJson(endpoint: String, jsonBody: String): String? {
        val conn = (URL(endpoint).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 4500
            readTimeout = 8000
            doOutput = true
            setRequestProperty("Content-Type", "application/json; charset=UTF-8")
            setRequestProperty("Accept", "application/json")
        }
        return try {
            conn.outputStream.use { os ->
                os.write(jsonBody.toByteArray(Charsets.UTF_8))
            }
            if (conn.responseCode in 200..299) {
                conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
            } else {
                null
            }
        } finally {
            conn.disconnect()
        }
    }
}
