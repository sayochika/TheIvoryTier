import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { BasketProvider } from './src/context/BasketContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <BasketProvider>
      <AppNavigator />
      <StatusBar style="auto" />
    </BasketProvider>
  );
}
