import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useInvestmentStore } from '../store/investmentStore';

export default function AddInvestmentScreen() {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [interestRate, setInterestRate] = useState('');
  const [notes, setNotes] = useState('');
  const { addInvestment } = useInvestmentStore();

  const handleAddInvestment = async () => {
    if (!amount || !date || !interestRate) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      await addInvestment({
        amount: parseFloat(amount),
        date,
        interestRate: parseFloat(interestRate),
        notes,
      });

      Alert.alert('Success', 'Investment added successfully');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setInterestRate('');
      setNotes('');
    } catch (error) {
      Alert.alert('Error', 'Failed to add investment');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add New Investment</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Amount (RON) *</Text>
        <TextInput
          style={styles.input}
          placeholder="1000"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Investment Date *</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Interest Rate (%) *</Text>
        <TextInput
          style={styles.input}
          placeholder="5"
          value={interestRate}
          onChangeText={setInterestRate}
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Optional notes..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
        />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleAddInvestment}>
        <Text style={styles.buttonText}>Save Investment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#6200EE',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
