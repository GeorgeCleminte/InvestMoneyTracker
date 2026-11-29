import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useInvestmentStore } from '../store/investmentStore';

export default function StatisticsScreen() {
  const { investments } = useInvestmentStore();
  const [stats, setStats] = useState({
    totalInvested: 0,
    totalEarnings: 0,
    activeCount: 0,
  });

  useEffect(() => {
    const totalInvested = investments
      .filter((inv) => inv.status !== 'completed')
      .reduce((sum, inv) => sum + inv.amount, 0);

    const totalEarnings = investments
      .filter((inv) => inv.status === 'completed')
      .reduce((sum, inv) => sum + (inv.maturityAmount - inv.amount), 0);

    const activeCount = investments.filter((inv) => inv.status === 'active').length;

    setStats({ totalInvested, totalEarnings, activeCount });
  }, [investments]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Statistics</Text>

      <View style={styles.statCard}>
        <Text style={styles.statLabel}>Total Invested</Text>
        <Text style={styles.statValue}>RON {stats.totalInvested.toFixed(2)}</Text>
      </View>

      <View style={styles.statCard}>
        <Text style={styles.statLabel}>Total Earnings</Text>
        <Text style={styles.statValue}>RON {stats.totalEarnings.toFixed(2)}</Text>
      </View>

      <View style={styles.statCard}>
        <Text style={styles.statLabel}>Active Investments</Text>
        <Text style={styles.statValue}>{stats.activeCount}</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>📊 How it Works</Text>
        <Text style={styles.infoText}>
          1. Add an investment with amount, date, and interest rate
        </Text>
        <Text style={styles.infoText}>
          2. After 1 year, you'll get a notification
        </Text>
        <Text style={styles.infoText}>
          3. Choose to withdraw or reinvest
        </Text>
        <Text style={styles.infoText}>
          4. Track your earnings here!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  statCard: {
    backgroundColor: '#6200EE',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 10,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 10,
    marginBottom: 30,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
});
