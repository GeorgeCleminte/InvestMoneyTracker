package com.investtracker.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.investtracker.app.data.models.Investment
import com.investtracker.app.ui.viewmodels.InvestmentViewModel
import java.time.LocalDate

@Composable
fun InvestmentListScreen(viewModel: InvestmentViewModel) {
    val activeInvestments by viewModel.activeInvestments.collectAsState(emptyList())

    Column(modifier = Modifier.fillMaxSize()) {
        Text(
            "Your Investments",
            modifier = Modifier.padding(16.dp),
            style = MaterialTheme.typography.headlineSmall
        )

        if (activeInvestments.isEmpty()) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                verticalArrangement = Arrangement.Center
            ) {
                Text("No active investments yet. Add one to get started!")
            }
        } else {
            LazyColumn(contentPadding = PaddingValues(16.dp)) {
                items(activeInvestments) { investment ->
                    InvestmentCard(investment)
                    Spacer(modifier = Modifier.height(8.dp))
                }
            }
        }
    }
}

@Composable
fun InvestmentCard(investment: Investment) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(8.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                "Amount: ${"%.2f".format(investment.amount)} RON",
                fontWeight = FontWeight.Bold,
                fontSize = 16.sp
            )
            Spacer(modifier = Modifier.height(8.dp))

            Text("Date: ${investment.date}")
            Text("Interest: ${investment.interestRate}%")
            Text("Maturity: ${investment.maturityDate}")
            Text("Maturity Amount: ${"%.2f".format(investment.maturityAmount)} RON")

            if (investment.notes.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text("Notes: ${investment.notes}", style = MaterialTheme.typography.bodySmall)
            }

            val daysLeft = investment.getDaysUntilMaturity()
            if (daysLeft >= 0) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    "Days until maturity: $daysLeft",
                    color = if (daysLeft <= 30) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary
                )
            }
        }
    }
}
