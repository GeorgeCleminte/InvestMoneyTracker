import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import InvestmentsScreen from './src/screens/InvestmentsScreen';
import AddInvestmentScreen from './src/screens/AddInvestmentScreen';
import StatisticsScreen from './src/screens/StatisticsScreen';
import LoginScreen from './src/screens/LoginScreen';

import { useAuthStore } from './src/store/authStore';
import { setupNotifications } from './src/services/notificationService';

const Tab = createBottomTabNavigator();

export default function App() {
  const { isAuthenticated, checkAuthStatus } = useAuthStore();

  useEffect(() => {
    checkAuthStatus();
    setupNotifications();
  }, []);

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={{
            headerShown: true,
            tabBarActiveTintColor: '#6200EE',
            tabBarInactiveTintColor: '#999',
          }}
        >
          <Tab.Screen
            name="Investments"
            component={InvestmentsScreen}
            options={{
              title: 'Your Investments',
              tabBarLabel: 'Investments',
            }}
          />
          <Tab.Screen
            name="AddInvestment"
            component={AddInvestmentScreen}
            options={{
              title: 'Add New Investment',
              tabBarLabel: 'Add New',
            }}
          />
          <Tab.Screen
            name="Statistics"
            component={StatisticsScreen}
            options={{
              title: 'Statistics',
              tabBarLabel: 'Stats',
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
