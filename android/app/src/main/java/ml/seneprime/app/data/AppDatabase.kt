package ml.seneprime.app.data

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "app_state")
data class AppStateEntity(
    @PrimaryKey val id: Int = 1,
    val payloadJson: String,
    val updatedAtEpochMs: Long = System.currentTimeMillis()
)

@Entity(tableName = "projects")
data class ProjectEntity(
    @PrimaryKey val id: String,
    val sortOrder: Int,
    val category: String,
    val fundedShares: Int,
    val totalShares: Int,
    val payloadJson: String
)

@Entity(tableName = "investments")
data class InvestmentEntity(
    @PrimaryKey val id: String,
    val sortOrder: Int,
    val projectId: String,
    val investedAmount: Long,
    val payloadJson: String
)

@Entity(tableName = "tontine_circles")
data class TontineCircleEntity(
    @PrimaryKey val id: String,
    val sortOrder: Int,
    val region: String,
    val payloadJson: String
)

@Dao
interface AppStateDao {
    @Query("SELECT * FROM app_state WHERE id = 1")
    fun observeState(): Flow<AppStateEntity?>

    @Query("SELECT * FROM app_state WHERE id = 1")
    suspend fun getStateOnce(): AppStateEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertState(entity: AppStateEntity)

    @Query("DELETE FROM app_state")
    suspend fun clearState()

    @Query("SELECT * FROM projects ORDER BY sortOrder ASC")
    suspend fun getAllProjects(): List<ProjectEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProjects(items: List<ProjectEntity>)

    @Query("DELETE FROM projects")
    suspend fun clearProjects()

    @Query("SELECT * FROM investments ORDER BY sortOrder ASC")
    suspend fun getAllInvestments(): List<InvestmentEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertInvestments(items: List<InvestmentEntity>)

    @Query("DELETE FROM investments")
    suspend fun clearInvestments()

    @Query("SELECT * FROM tontine_circles ORDER BY sortOrder ASC")
    suspend fun getAllTontines(): List<TontineCircleEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTontines(items: List<TontineCircleEntity>)

    @Query("DELETE FROM tontine_circles")
    suspend fun clearTontines()
}

@Database(
    entities = [
        AppStateEntity::class,
        ProjectEntity::class,
        InvestmentEntity::class,
        TontineCircleEntity::class
    ],
    version = 2,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun appStateDao(): AppStateDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "seneprime_ml_db"
                ).fallbackToDestructiveMigration(true)
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
