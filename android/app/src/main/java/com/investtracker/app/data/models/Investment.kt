package com.investtracker.app.data.models

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.time.LocalDate

@Entity(tableName = "investments")
data class Investment(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val amount: Double = 0.0,
    val date: String = "", // Format: yyyy-MM-dd
    val maturityDate: String = "", // Format: yyyy-MM-dd (date + 1 year)
    val interestRate: Double = 0.0, // Percentage
    val notes: String = "",
    val maturityAmount: Double = 0.0, // amount + interest
    val status: String = "active", // active, completed, partial
    val createdAt: Long = System.currentTimeMillis(),
    val remainingAmount: Double = 0.0, // For partial withdrawals
    val lastInterestCalculated: Long = createdAt, // Timestamp
    val syncedWithCloud: Boolean = false,
    val cloudId: String = "" // Firebase document ID
) {
    fun getTotalEarnings(): Double = maturityAmount - amount

    fun getFormattedMaturityDate(): String {
        return try {
            val date = LocalDate.parse(maturityDate)
            date.toString()
        } catch (e: Exception) {
            maturityDate
        }
    }

    fun isMatured(): Boolean {
        return try {
            val today = LocalDate.now()
            val maturity = LocalDate.parse(maturityDate)
            today.isAfter(maturity) || today.isEqual(maturity)
        } catch (e: Exception) {
            false
        }
    }

    fun getDaysUntilMaturity(): Long {
        return try {
            val today = LocalDate.now()
            val maturity = LocalDate.parse(maturityDate)
            java.time.temporal.ChronoUnit.DAYS.between(today, maturity)
        } catch (e: Exception) {
            -1L
        }
    }
}
