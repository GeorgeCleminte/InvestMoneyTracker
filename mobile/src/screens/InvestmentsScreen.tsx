import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useInvestmentStore } from '../store/investmentStore';
import { Investment } from '../types/investment';

export default function InvestmentsScreen() {
  const { investments, loadInvestments, deleteInvestment, updateInvestment } = useInvestmentStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadInvestments();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadInvestments();
    setRefreshing(false);
  };

  const handleMaturityAction = (investment: Investment, action: 'withdraw_all' | 'withdraw_amount' | 'keep_invested') => {
    updateInvestment(investment.id, action);
    Alert.alert('Success', 'Investment updated successfully');
  };

  const renderInvestment = ({ item }: { item: Investment }) => {
    const daysLeft = Math.ceil((new Date(item.maturityDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const isMatured = daysLeft <= 0;

    return (
      <View style={[styles.card, isMatured && styles.cardMatured]}>
        <View style={styles.cardHeader}>
          <Text style={styles.amount}>RON {item.amount.toFixed(2)}</Text>
          <TouchableOpacity onPress={() => deleteInvestment(item.id)}>
            <Text style={styles.deleteBtn}>🗑️</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.detail}>📅 Date: {item.date}</Text>
        <Text style={styles.detail}>💹 Interest: {item.interestRate}%</Text>
        <Text style={styles.detail}>🎯 Maturity: {item.maturityDate}</Text>
        <Text style={styles.detail}>💰 Amount at Maturity: RON {item.maturityAmount.toFixed(2)}</Text>

        {item.notes && <Text style={styles.detail}>📝 {item.notes}</Text>}

        {daysLeft > 0 && (
          <Text style={styles.daysLeft}>⏰ {daysLeft} days until maturity</Text>
        )}

        {isMatured && (
          <View style={styles.maturityActions}>
            <Text style={styles.maturityTitle}>⚠️ Investment Matured!</Text>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleMaturityAction(item, 'withdraw_all')}
            >
              <Text style={styles.actionBtnText}>Withdraw All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleMaturityAction(item, 'withdraw_amount')}
            >
              <Text style={styles.actionBtnText}>Withdraw Amount</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleMaturityAction(item, 'keep_invested')}
            >
              <Text style={styles.actionBtnText}>Keep Invested</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {investments.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No investments yet</Text>
          <Text style={styles.emptySubtext}>Add one to get started!</Text>
        </View>
      ) : (
        <FlatList
          data={investments}
          renderItem={renderInvestment}
          keyExtractor={(item) => item.id}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
    backgroundColor: '#f5f5f5',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#6200EE',
  },
  cardMatured: {
    borderLeftColor: '#ff6b6b',
    backgroundColor: '#fff5f5',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6200EE',
  },
  deleteBtn: {
    fontSize: 20,
  },
  detail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  daysLeft: {
    fontSize: 14,
    color: '#ff6b6b',
    fontWeight: 'bold',
    marginTop: 10,
  },
  maturityActions: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  maturityTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ff6b6b',
    marginBottom: 10,
  },
  actionBtn: {
    backgroundColor: '#6200EE',
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 5,
  },
});
