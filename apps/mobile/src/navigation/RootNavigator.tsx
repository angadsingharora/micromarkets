import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import MarketScreen from '../screens/MarketScreen';
import CreateScreen from '../screens/CreateScreen';

export type RootStackParamList = {
  Home: undefined;
  Market: { marketId: string };
  Create: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#f3f4f6',
  },
};

export const RootNavigator = () => {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'MicroMarkets' }}
        />
        <Stack.Screen
          name="Market"
          component={MarketScreen}
          options={{ title: 'Forecast' }}
        />
        <Stack.Screen
          name="Create"
          component={CreateScreen}
          options={{ title: 'Create decision' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};


