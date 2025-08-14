import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './app/screens/LoginScreen';  
import LoginPage from './app/screens/LoginPage';      
import ForgotPass from './app/screens/ForgotPass';
import RegisterScreen from './app/screens/FirstSetup';
import Dashboard from './app/screens/Dashboard';
import Home from './app/screens/Home';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={LoginScreen} />    
        <Stack.Screen name="Login" component={LoginPage} />      
        <Stack.Screen name="ForgotPass" component={ForgotPass} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Dashboard" component={Dashboard} />
        <Stack.Screen name="HomePage" component={Home} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
