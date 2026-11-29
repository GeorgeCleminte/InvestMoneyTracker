package com.investtracker.app

import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModelProvider
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.database.FirebaseDatabase
import com.investtracker.app.data.database.InvestmentDatabase
import com.investtracker.app.data.repositories.InvestmentRepository
import com.investtracker.app.ui.screens.InvestmentListScreen
import com.investtracker.app.ui.screens.LoginScreen
import com.investtracker.app.ui.screens.StatisticsScreen
import com.investtracker.app.ui.theme.InvestMoneyTrackerTheme
import com.investtracker.app.ui.viewmodels.InvestmentViewModel
import com.investtracker.app.ui.viewmodels.InvestmentViewModelFactory

class MainActivity : ComponentActivity() {

    private lateinit var viewModel: InvestmentViewModel
    private lateinit var auth: FirebaseAuth

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Initialize Firebase
        FirebaseDatabase.getInstance().setPersistenceEnabled(true)
        auth = FirebaseAuth.getInstance()

        // Initialize ViewModel
        val database = InvestmentDatabase.getDatabase(this)
        val repository = InvestmentRepository(database.investmentDao(), auth)
        viewModel = ViewModelProvider(
            this,
            InvestmentViewModelFactory(repository)
        ).get(InvestmentViewModel::class.java)

        // Request notification permission for Android 13+
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            requestPermissions(
                arrayOf(android.Manifest.permission.POST_NOTIFICATIONS),
                0
            )
        }

        setContent {
            InvestMoneyTrackerTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    if (auth.currentUser == null) {
                        LoginScreen(auth = auth, viewModel = viewModel)
                    } else {
                        MainScreen(viewModel)
                    }
                }
            }
        }
    }
}

@Composable
fun MainScreen(viewModel: InvestmentViewModel) {
    var selectedTab by remember { mutableIntStateOf(0) }
    val tabs = listOf("Investments", "Statistics", "Add New")

    Column(modifier = Modifier.fillMaxSize()) {
        TabRow(selectedTabIndex = selectedTab) {
            tabs.forEachIndexed { index, title ->
                Tab(
                    text = { Text(title) },
                    selected = selectedTab == index,
                    onClick = { selectedTab = index }
                )
            }
        }

        Box(modifier = Modifier.fillMaxSize()) {
            when (selectedTab) {
                0 -> InvestmentListScreen(viewModel)
                1 -> StatisticsScreen(viewModel)
                2 -> AddInvestmentScreen(viewModel) { selectedTab = 0 }
            }
        }
    }
}

@Composable
fun AddInvestmentScreen(
    viewModel: InvestmentViewModel,
    onInvestmentAdded: () -> Unit
) {
    var amount by remember { mutableIntStateOf(0) }
    var date by remember { mutableIntStateOf("") }
    var interestRate by remember { mutableIntStateOf(0) }
    var notes by remember { mutableIntStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Add New Investment", style = MaterialTheme.typography.headlineSmall)
        Spacer(modifier = Modifier.height(16.dp))

        Button(
            onClick = {
                if (amount > 0 && date.isNotEmpty() && interestRate > 0) {
                    viewModel.addInvestment(
                        amount = amount.toDouble(),
                        date = date,
                        interestRate = interestRate.toDouble(),
                        notes = notes
                    )
                    onInvestmentAdded()
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Save Investment")
        }
    }
}
