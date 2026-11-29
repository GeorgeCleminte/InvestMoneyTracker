package com.investtracker.app.data.repositories

import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.database.FirebaseDatabase
import com.investtracker.app.data.database.InvestmentDao
import com.investtracker.app.data.models.Investment
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.tasks.await

class InvestmentRepository(
    private val dao: InvestmentDao,
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val database: FirebaseDatabase = FirebaseDatabase.getInstance()
) {

    private val userId: String?
        get() = auth.currentUser?.uid

    private val investmentsRef
        get() = database.reference.child("users").child(userId ?: "").child("investments")

    // Local database operations
    suspend fun addInvestment(investment: Investment): Long {
        return dao.insert(investment)
    }

    suspend fun updateInvestment(investment: Investment) {
        dao.update(investment)
        syncToCloud(investment)
    }

    suspend fun deleteInvestment(investment: Investment) {
        dao.delete(investment)
        if (investment.cloudId.isNotEmpty()) {
            investmentsRef.child(investment.cloudId).removeValue().await()
        }
    }

    fun getAllInvestments(): Flow<List<Investment>> = dao.getAllInvestments()

    fun getActiveInvestments(): Flow<List<Investment>> = dao.getActiveInvestments()

    fun getCompletedInvestments(): Flow<List<Investment>> = dao.getCompletedInvestments()

    fun getTotalInvestedAmount(): Flow<Double?> = dao.getTotalInvestedAmount()

    fun getTotalEarnings(): Flow<Double?> = dao.getTotalEarnings()

    suspend fun getMaturedInvestments(): List<Investment> = dao.getMaturedInvestments()

    fun getActiveInvestmentCount(): Flow<Int> = dao.getActiveInvestmentCount()

    // Cloud synchronization
    private suspend fun syncToCloud(investment: Investment) {
        try {
            if (userId == null) return

            val investmentMap = mapOf(
                "amount" to investment.amount,
                "date" to investment.date,
                "maturityDate" to investment.maturityDate,
                "interestRate" to investment.interestRate,
                "notes" to investment.notes,
                "maturityAmount" to investment.maturityAmount,
                "status" to investment.status,
                "createdAt" to investment.createdAt,
                "remainingAmount" to investment.remainingAmount,
                "lastInterestCalculated" to investment.lastInterestCalculated
            )

            val cloudId = if (investment.cloudId.isEmpty()) {
                investmentsRef.push().key ?: return
            } else {
                investment.cloudId
            }

            investmentsRef.child(cloudId).setValue(investmentMap).await()

            // Update local record with cloudId
            if (investment.cloudId.isEmpty()) {
                dao.update(investment.copy(cloudId = cloudId, syncedWithCloud = true))
            } else {
                dao.update(investment.copy(syncedWithCloud = true))
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    suspend fun syncFromCloud() {
        try {
            if (userId == null) return

            val snapshot = investmentsRef.get().await()
            snapshot.children.forEach { childSnapshot ->
                val cloudId = childSnapshot.key ?: return@forEach
                val data = childSnapshot.value as? Map<*, *> ?: return@forEach

                val investment = Investment(
                    amount = (data["amount"] as? Number)?.toDouble() ?: 0.0,
                    date = data["date"] as? String ?: "",
                    maturityDate = data["maturityDate"] as? String ?: "",
                    interestRate = (data["interestRate"] as? Number)?.toDouble() ?: 0.0,
                    notes = data["notes"] as? String ?: "",
                    maturityAmount = (data["maturityAmount"] as? Number)?.toDouble() ?: 0.0,
                    status = data["status"] as? String ?: "active",
                    createdAt = (data["createdAt"] as? Number)?.toLong() ?: System.currentTimeMillis(),
                    remainingAmount = (data["remainingAmount"] as? Number)?.toDouble() ?: 0.0,
                    lastInterestCalculated = (data["lastInterestCalculated"] as? Number)?.toLong() ?: System.currentTimeMillis(),
                    syncedWithCloud = true,
                    cloudId = cloudId
                )

                val existing = dao.getById(investment.id)
                if (existing == null) {
                    dao.insert(investment)
                } else {
                    dao.update(investment)
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    suspend fun syncAll() {
        syncFromCloud()
        val unsyncedInvestments = dao.getUnsyncedInvestments()
        unsyncedInvestments.forEach { syncToCloud(it) }
    }
}
