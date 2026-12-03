package ml.seneprime.app

import ml.seneprime.app.util.EsriTileEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs

class EsriTileEngineTest {

    @Test
    fun layerKeysFor_usesHybridTripleStackByDefault() {
        assertEquals(listOf("imagery", "trans", "labels"), EsriTileEngine.layerKeysFor("hybrid"))
        assertEquals(listOf("imagery"), EsriTileEngine.layerKeysFor("satellite"))
        assertEquals(listOf("topo"), EsriTileEngine.layerKeysFor("terrain"))
        assertEquals(listOf("street"), EsriTileEngine.layerKeysFor("roadmap"))
    }

    @Test
    fun mercatorMath_roundTripsMaliParcelCoordinates() {
        val sikassoLat = 11.3176
        val sikassoLng = -5.6665

        val normY = EsriTileEngine.latToNormY(sikassoLat)
        val normX = EsriTileEngine.lngToNormX(sikassoLng)
        val decodedLat = EsriTileEngine.normYToLat(normY)
        val decodedLng = (normX * 360.0) - 180.0

        assertTrue(abs(decodedLat - sikassoLat) < 1e-6)
        assertTrue(abs(decodedLng - sikassoLng) < 1e-6)
    }

    @Test
    fun latLngToTileCoords_producesValidZoomTileBounds() {
        val zoom = 14
        val (tx, ty) = EsriTileEngine.latLngToTileCoords(13.44, -6.26, zoom)
        val maxTile = (1 shl zoom).toDouble()
        assertTrue(tx > 0.0 && tx < maxTile)
        assertTrue(ty > 0.0 && ty < maxTile)
    }
}
