import LoginScreen from './app/screens/LoginScreen';
import LoginPage from './app/screens/LoginPage';
import ForgotPass from './app/screens/ForgotPass';
import RegisterScreen from './app/screens/RegisterScreen';
import Dashboard from './app/screens/Dashboard';
import { StyleSheet, Text, View } from 'react-native';
import * as React from 'react';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './app/screens/Home';

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Home',
  screenOptions: {
    headerShown: false,
  },
  screens: {
    Home: {
      screen: LoginScreen,
    },
    Login: LoginPage,
    ForgotPass: ForgotPass,
    Register: RegisterScreen,
    HomePage: Home,
    Dashboard: Dashboard,
  },
});

const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return <Navigation />;
}


