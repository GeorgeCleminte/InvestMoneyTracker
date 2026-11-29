package com.investtracker.app.receivers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.investtracker.app.MainActivity
import kotlinx.coroutines.GlobalScope
import kotlinx.coroutines.launch

class NotificationReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        // This receiver checks for matured investments periodically
        // Called by WorkManager at scheduled times
        GlobalScope.launch {
            // Check matured investments
            val sharedPref = context.getSharedPreferences("investment_pref", Context.MODE_PRIVATE)
            val lastCheck = sharedPref.getLong("last_maturity_check", 0)
            val now = System.currentTimeMillis()

            // Check only once per hour
            if (now - lastCheck > 3600000) {
                sharedPref.edit().putLong("last_maturity_check", now).apply()
                // Check will be done by MainActivity through ViewModel
            }
        }
    }
}
