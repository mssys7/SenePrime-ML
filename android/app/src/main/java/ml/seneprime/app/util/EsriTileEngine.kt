package ml.seneprime.app.util

import android.content.Context
import android.graphics.BitmapFactory
import android.util.LruCache
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ConcurrentHashMap
import kotlin.math.PI
import kotlin.math.atan
import kotlin.math.cos
import kotlin.math.ln
import kotlin.math.pow
import kotlin.math.sinh
import kotlin.math.tan

/**
 * Pure-Kotlin Web-Mercator (EPSG:3857) tile engine backed by Esri's free public
 * ArcGIS REST Slippy Tile servers (World Imagery + Hybrid Reference Layers).
 * No API key required. Note Esri REST URL ordering is /tile/{z}/{y}/{x}.
 */
object EsriTileEngine {

    enum class BaseStyle(val id: String, val badgeLabel: String) {
        HYBRID("hybrid", "Esri Hybride"),
        SATELLITE("satellite", "Esri Satellite"),
        TERRAIN("terrain", "Esri Relief"),
        ROADMAP("roadmap", "Esri Routier")
    }

    private const val TILE_WORLD_BASE = 256.0
    private const val MAX_DISK_BYTES = 40L * 1024L * 1024L // 40 MB offline disk cap
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val downloadSemaphore = Semaphore(6)
    private val inFlight = ConcurrentHashMap.newKeySet<String>()
    private val emptyOverlays = ConcurrentHashMap.newKeySet<String>()

    private val memoryCache = LruCache<String, ImageBitmap>(280)

    private val _tileEpoch = MutableStateFlow(0)
    val tileEpoch: StateFlow<Int> = _tileEpoch.asStateFlow()

    private val _activeDownloads = MutableStateFlow(0)
    val activeDownloads: StateFlow<Int> = _activeDownloads.asStateFlow()

    private val _cachedTileCount = MutableStateFlow(0)
    val cachedTileCount: StateFlow<Int> = _cachedTileCount.asStateFlow()

    fun layerKeysFor(style: String): List<String> = when (style) {
        "satellite" -> listOf("imagery")
        "terrain" -> listOf("topo")
        "roadmap" -> listOf("street")
        else -> listOf("imagery", "trans", "labels") // Default: Satellite Hybrid
    }

    private fun buildTileUrl(layerKey: String, z: Int, x: Int, y: Int): String = when (layerKey) {
        "imagery" -> "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/$z/$y/$x"
        "trans" -> "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/$z/$y/$x"
        "labels" -> "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/$z/$y/$x"
        "topo" -> "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/$z/$y/$x"
        "street" -> "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/$z/$y/$x"
        else -> "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/$z/$y/$x"
    }

    private fun cacheKey(layerKey: String, z: Int, x: Int, y: Int): String = "${layerKey}_${z}_${x}_${y}"

    fun getCachedTile(layerKey: String, z: Int, x: Int, y: Int): ImageBitmap? =
        memoryCache.get(cacheKey(layerKey, z, x, y))

    fun refreshDiskStats(context: Context) {
        val dir = File(context.applicationContext.cacheDir, "esri_tiles")
        val count = dir.listFiles()?.size ?: 0
        _cachedTileCount.value = count
    }

    fun clearCache(context: Context) {
        val appCtx = context.applicationContext
        memoryCache.evictAll()
        emptyOverlays.clear()
        scope.launch {
            runCatching {
                val dir = File(appCtx.cacheDir, "esri_tiles")
                dir.listFiles()?.forEach { it.delete() }
                _cachedTileCount.value = 0
                _tileEpoch.update { it + 1 }
            }
        }
    }

    private fun trimDiskCache(cacheDir: File) {
        runCatching {
            val files = cacheDir.listFiles() ?: return
            var totalBytes = files.sumOf { it.length() }
            if (totalBytes <= MAX_DISK_BYTES) {
                _cachedTileCount.value = files.size
                return
            }
            val sortedOldestFirst = files.sortedBy { it.lastModified() }
            var remainingCount = files.size
            for (f in sortedOldestFirst) {
                if (totalBytes <= MAX_DISK_BYTES * 8L / 10L) break
                val sz = f.length()
                if (f.delete()) {
                    totalBytes -= sz
                    remainingCount--
                }
            }
            _cachedTileCount.value = remainingCount.coerceAtLeast(0)
        }
    }

    /**
     * Request a tile asynchronously (memory -> disk cache -> Esri HTTPS REST endpoint).
     * Emits on [tileEpoch] once decoded so Canvas redraws smoothly.
     */
    fun requestTile(context: Context, layerKey: String, z: Int, x: Int, y: Int) {
        val maxIndex = (1 shl z) - 1
        if (z < 0 || x < 0 || x > maxIndex || y < 0 || y > maxIndex) return
        val key = cacheKey(layerKey, z, x, y)
        if (memoryCache.get(key) != null || emptyOverlays.contains(key)) return
        if (!inFlight.add(key)) return

        val appCtx = context.applicationContext
        scope.launch {
            _activeDownloads.update { it + 1 }
            try {
                downloadSemaphore.withPermit {
                    val cacheDir = File(appCtx.cacheDir, "esri_tiles").apply { mkdirs() }
                    val diskFile = File(cacheDir, "$key.img")

                    var bytes: ByteArray? = if (diskFile.exists() && diskFile.length() > 64L) {
                        diskFile.setLastModified(System.currentTimeMillis())
                        runCatching { diskFile.readBytes() }.getOrNull()
                    } else null

                    if (bytes == null) {
                        val url = URL(buildTileUrl(layerKey, z, x, y))
                        val conn = (url.openConnection() as HttpURLConnection).apply {
                            connectTimeout = 7000
                            readTimeout = 9000
                            setRequestProperty("User-Agent", "SenePrimeML-Android/2.0 (Cadastre Mali)")
                            setRequestProperty("Accept", "image/png,image/jpeg,image/*")
                        }
                        try {
                            val code = conn.responseCode
                            if (code == 200) {
                                val downloaded = conn.inputStream.use { it.readBytes() }
                                if (downloaded.size > 64) {
                                    bytes = downloaded
                                    runCatching {
                                        diskFile.writeBytes(downloaded)
                                        trimDiskCache(cacheDir)
                                    }
                                } else if (layerKey == "trans" || layerKey == "labels") {
                                    emptyOverlays.add(key)
                                }
                            } else if (code == 404 && (layerKey == "trans" || layerKey == "labels")) {
                                emptyOverlays.add(key)
                            }
                        } finally {
                            conn.disconnect()
                        }
                    }

                    if (bytes != null) {
                        val bmp = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                        if (bmp != null) {
                            memoryCache.put(key, bmp.asImageBitmap())
                            _tileEpoch.update { it + 1 }
                        }
                    }
                }
            } catch (_: Exception) {
                // Keep silent for flaky rural networks; fallback vector grid stays visible
            } finally {
                _activeDownloads.update { (it - 1).coerceAtLeast(0) }
                inFlight.remove(key)
            }
        }
    }

    // ---- Web Mercator (EPSG:3857) Math ----

    fun latToNormY(lat: Double): Double {
        val clamped = lat.coerceIn(-85.05112878, 85.05112878)
        val rad = Math.toRadians(clamped)
        return (1.0 - ln(tan(rad) + 1.0 / cos(rad)) / PI) / 2.0
    }

    fun lngToNormX(lng: Double): Double = (lng + 180.0) / 360.0

    fun normYToLat(normY: Double): Double {
        val clamped = normY.coerceIn(0.0, 1.0)
        return Math.toDegrees(atan(sinh(PI * (1.0 - 2.0 * clamped))))
    }

    fun latLngToTileCoords(lat: Double, lng: Double, zoom: Int): Pair<Double, Double> {
        val n = 2.0.pow(zoom)
        return Pair(lngToNormX(lng) * n, latToNormY(lat) * n)
    }

    fun worldPixelSize(zoom: Double, tileVisualPx: Double = TILE_WORLD_BASE): Double =
        2.0.pow(zoom) * tileVisualPx
}
