package com.investtracker.app.data.database

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Update
import com.investtracker.app.data.models.Investment
import kotlinx.coroutines.flow.Flow

@Dao
interface InvestmentDao {
    @Insert
    suspend fun insert(investment: Investment): Long

    @Update
    suspend fun update(investment: Investment)

    @Delete
    suspend fun delete(investment: Investment)

    @Query("SELECT * FROM investments WHERE id = :id")
    suspend fun getById(id: Long): Investment?

    @Query("SELECT * FROM investments ORDER BY maturityDate ASC")
    fun getAllInvestments(): Flow<List<Investment>>

    @Query("SELECT * FROM investments WHERE status = 'active' ORDER BY maturityDate ASC")
    fun getActiveInvestments(): Flow<List<Investment>>

    @Query("SELECT * FROM investments WHERE status = 'completed' ORDER BY createdAt DESC")
    fun getCompletedInvestments(): Flow<List<Investment>>

    @Query("SELECT SUM(amount) FROM investments WHERE status IN ('active', 'partial')")
    fun getTotalInvestedAmount(): Flow<Double?>

    @Query("SELECT SUM(maturityAmount - amount) FROM investments WHERE status = 'completed'")
    fun getTotalEarnings(): Flow<Double?>

    @Query("SELECT * FROM investments WHERE maturityDate <= DATE('now') AND status = 'active'")
    suspend fun getMaturedInvestments(): List<Investment>

    @Query("SELECT * FROM investments WHERE syncedWithCloud = 0")
    suspend fun getUnsyncedInvestments(): List<Investment>

    @Query("DELETE FROM investments WHERE id = :id")
    suspend fun deleteById(id: Long)

    @Query("DELETE FROM investments")
    suspend fun deleteAll()

    @Query("SELECT COUNT(*) FROM investments WHERE status = 'active'")
    fun getActiveInvestmentCount(): Flow<Int>
}
