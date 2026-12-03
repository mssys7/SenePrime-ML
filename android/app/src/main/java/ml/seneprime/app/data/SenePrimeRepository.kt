package ml.seneprime.app.data

import androidx.room.withTransaction
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import ml.seneprime.app.model.PersistedAppState
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.TontineCircle
import ml.seneprime.app.model.UserInvestment

/**
 * Thread-safe repository combining normalized Room entities and a persistence Mutex
 * so concurrent state updates never overwrite each other out of order.
 */
class SenePrimeRepository(
    private val db: AppDatabase,
    private val json: Json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }
) {
    private val dao = db.appStateDao()
    private val writeMutex = Mutex()

    suspend fun loadState(): PersistedAppState? = writeMutex.withLock {
        val baseRow = dao.getStateOnce() ?: return@withLock null
        val base = runCatching {
            json.decodeFromString<PersistedAppState>(baseRow.payloadJson)
        }.getOrNull() ?: return@withLock null

        val projRows = dao.getAllProjects()
        val invRows = dao.getAllInvestments()
        val tonRows = dao.getAllTontines()

        val projects = if (projRows.isNotEmpty()) {
            projRows.mapNotNull { row ->
                runCatching { json.decodeFromString<Project>(row.payloadJson) }.getOrNull()
            }
        } else base.projects

        val investments = if (invRows.isNotEmpty()) {
            invRows.mapNotNull { row ->
                runCatching { json.decodeFromString<UserInvestment>(row.payloadJson) }.getOrNull()
            }
        } else base.investments

        val tontines = if (tonRows.isNotEmpty()) {
            tonRows.mapNotNull { row ->
                runCatching { json.decodeFromString<TontineCircle>(row.payloadJson) }.getOrNull()
            }
        } else base.tontineCircles

        return@withLock base.copy(
            projects = projects,
            investments = investments,
            tontineCircles = tontines
        )
    }

    suspend fun saveState(state: PersistedAppState) {
        writeMutex.withLock {
            db.withTransaction {
                val payload = json.encodeToString(state)
                dao.upsertState(AppStateEntity(id = 1, payloadJson = payload))

                dao.clearProjects()
                dao.insertProjects(
                    state.projects.mapIndexed { idx, p ->
                        ProjectEntity(
                            id = p.id,
                            sortOrder = idx,
                            category = p.category,
                            fundedShares = p.fundedShares,
                            totalShares = p.totalShares,
                            payloadJson = json.encodeToString(p)
                        )
                    }
                )

                dao.clearInvestments()
                dao.insertInvestments(
                    state.investments.mapIndexed { idx, inv ->
                        InvestmentEntity(
                            id = inv.id,
                            sortOrder = idx,
                            projectId = inv.projectId,
                            investedAmount = inv.investedAmount,
                            payloadJson = json.encodeToString(inv)
                        )
                    }
                )

                dao.clearTontines()
                dao.insertTontines(
                    state.tontineCircles.mapIndexed { idx, c ->
                        TontineCircleEntity(
                            id = c.id,
                            sortOrder = idx,
                            region = c.region,
                            payloadJson = json.encodeToString(c)
                        )
                    }
                )
            }
        }
    }

    suspend fun resetAndSave(fresh: PersistedAppState) {
        writeMutex.withLock {
            db.withTransaction {
                dao.clearState()
                dao.clearProjects()
                dao.clearInvestments()
                dao.clearTontines()
            }
        }
        saveState(fresh)
    }
}
