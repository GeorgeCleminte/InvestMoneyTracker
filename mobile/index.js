import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function Loading() {
  return (
    <View style={styles.container}>
      {/* Splash screen loading state */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#6200EE',
  },
});
