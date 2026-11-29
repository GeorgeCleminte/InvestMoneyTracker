package com.investtracker.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModelProvider
import com.google.firebase.auth.FirebaseAuth
import com.investtracker.app.data.database.InvestmentDatabase
import com.investtracker.app.data.repositories.InvestmentRepository
import com.investtracker.app.ui.theme.InvestMoneyTrackerTheme
import com.investtracker.app.ui.viewmodels.InvestmentViewModel
import com.investtracker.app.ui.viewmodels.InvestmentViewModelFactory

class MaturityNotificationActivity : ComponentActivity() {

    private lateinit var viewModel: InvestmentViewModel
    private lateinit var auth: FirebaseAuth

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        auth = FirebaseAuth.getInstance()
        val database = InvestmentDatabase.getDatabase(this)
        val repository = InvestmentRepository(database.investmentDao(), auth)
        viewModel = ViewModelProvider(
            this,
            InvestmentViewModelFactory(repository)
        ).get(InvestmentViewModel::class.java)

        val investmentId = intent.getStringExtra("investmentId") ?: ""

        setContent {
            InvestMoneyTrackerTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MaturityDialog(investmentId, viewModel, onDismiss = { finish() })
                }
            }
        }
    }
}

@Composable
fun MaturityDialog(
    investmentId: String,
    viewModel: InvestmentViewModel,
    onDismiss: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Card(modifier = Modifier.fillMaxWidth()) {
            Column(
                modifier = Modifier.padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    "Investment Matured!",
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
                Spacer(modifier = Modifier.height(16.dp))
                Text("What would you like to do?")
                Spacer(modifier = Modifier.height(24.dp))

                // Option 1: Withdraw all
                Button(
                    onClick = {
                        // Handle action
                        onDismiss()
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Withdraw All (Amount + Interest)")
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Option 2: Withdraw amount, keep interest
                Button(
                    onClick = {
                        // Handle action
                        onDismiss()
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Withdraw Amount, Keep Interest")
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Option 3: Keep invested
                Button(
                    onClick = {
                        // Handle action
                        onDismiss()
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Keep Everything Invested")
                }
            }
        }
    }
}
