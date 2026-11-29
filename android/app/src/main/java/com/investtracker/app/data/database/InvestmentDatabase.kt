package com.investtracker.app.data.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.investtracker.app.data.models.Investment

@Database(
    entities = [Investment::class],
    version = 1,
    exportSchema = false
)
abstract class InvestmentDatabase : RoomDatabase() {
    abstract fun investmentDao(): InvestmentDao

    companion object {
        @Volatile
        private var Instance: InvestmentDatabase? = null

        fun getDatabase(context: Context): InvestmentDatabase {
            return Instance ?: synchronized(this) {
                Room.databaseBuilder(
                    context.applicationContext,
                    InvestmentDatabase::class.java,
                    "investment_database"
                )
                    .fallbackToDestructiveMigration()
                    .build()
                    .also { Instance = it }
            }
        }
    }
}
