package com.investtracker.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.investtracker.app.data.models.Investment
import com.investtracker.app.data.repositories.InvestmentRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.time.LocalDate

class InvestmentViewModel(
    private val repository: InvestmentRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow<UiState>(UiState.Loading)
    val uiState = _uiState.asStateFlow()

    val allInvestments: Flow<List<Investment>> = repository.getAllInvestments()
    val activeInvestments: Flow<List<Investment>> = repository.getActiveInvestments()
    val completedInvestments: Flow<List<Investment>> = repository.getCompletedInvestments()
    val totalInvestedAmount: Flow<Double?> = repository.getTotalInvestedAmount()
    val totalEarnings: Flow<Double?> = repository.getTotalEarnings()
    val activeCount: Flow<Int> = repository.getActiveInvestmentCount()

    fun addInvestment(
        amount: Double,
        date: String,
        interestRate: Double,
        notes: String
    ) = viewModelScope.launch {
        try {
            val maturityDate = calculateMaturityDate(date)
            val maturityAmount = amount * (1 + interestRate / 100)

            val investment = Investment(
                amount = amount,
                date = date,
                maturityDate = maturityDate,
                interestRate = interestRate,
                notes = notes,
                maturityAmount = maturityAmount,
                status = "active",
                createdAt = System.currentTimeMillis(),
                remainingAmount = amount
            )

            repository.addInvestment(investment)
            _uiState.value = UiState.Success("Investment added successfully")
        } catch (e: Exception) {
            _uiState.value = UiState.Error(e.message ?: "Unknown error")
        }
    }

    fun updateInvestmentStatus(
        investment: Investment,
        action: MaturityAction
    ) = viewModelScope.launch {
        try {
            val updatedInvestment = when (action) {
                MaturityAction.WITHDRAW_ALL -> {
                    investment.copy(status = "completed", remainingAmount = 0.0)
                }
                MaturityAction.WITHDRAW_AMOUNT -> {
                    // Keep interest, reinvest it
                    val newAmount = investment.maturityAmount - investment.amount
                    val newMaturityDate = calculateMaturityDate(LocalDate.now().toString())
                    investment.copy(
                        status = "partial",
                        amount = newAmount,
                        remainingAmount = newAmount,
                        date = LocalDate.now().toString(),
                        maturityDate = newMaturityDate,
                        maturityAmount = newAmount * (1 + investment.interestRate / 100),
                        createdAt = System.currentTimeMillis()
                    )
                }
                MaturityAction.KEEP_INVESTED -> {
                    // Recalculate new maturity date with compound interest
                    val newMaturityDate = calculateMaturityDate(LocalDate.now().toString())
                    investment.copy(
                        date = LocalDate.now().toString(),
                        maturityDate = newMaturityDate,
                        maturityAmount = investment.maturityAmount * (1 + investment.interestRate / 100),
                        createdAt = System.currentTimeMillis()
                    )
                }
            }

            repository.updateInvestment(updatedInvestment)
            _uiState.value = UiState.Success("Investment updated successfully")
        } catch (e: Exception) {
            _uiState.value = UiState.Error(e.message ?: "Unknown error")
        }
    }

    fun deleteInvestment(investment: Investment) = viewModelScope.launch {
        try {
            repository.deleteInvestment(investment)
            _uiState.value = UiState.Success("Investment deleted successfully")
        } catch (e: Exception) {
            _uiState.value = UiState.Error(e.message ?: "Unknown error")
        }
    }

    fun syncWithCloud() = viewModelScope.launch {
        try {
            _uiState.value = UiState.Loading
            repository.syncAll()
            _uiState.value = UiState.Success("Synced with cloud")
        } catch (e: Exception) {
            _uiState.value = UiState.Error(e.message ?: "Sync failed")
        }
    }

    private fun calculateMaturityDate(startDate: String): String {
        return try {
            val start = LocalDate.parse(startDate)
            start.plusYears(1).toString()
        } catch (e: Exception) {
            startDate
        }
    }

    sealed class UiState {
        object Loading : UiState()
        data class Success(val message: String) : UiState()
        data class Error(val message: String) : UiState()
    }

    enum class MaturityAction {
        WITHDRAW_ALL,
        WITHDRAW_AMOUNT,
        KEEP_INVESTED
    }
}
