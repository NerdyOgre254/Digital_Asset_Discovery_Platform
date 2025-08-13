import LoginScreen from "./screens/LoginScreen";
import LoginPage from "./screens/LoginPage";
import ForgotPass from "./screens/ForgotPass";
import RegisterScreen from "./screens/FirstSetup";
import Dashboard from "./screens/Dashboard";
import { StyleSheet, Text, View } from "react-native";
import * as React from "react";
import { createStaticNavigation } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "./screens/Home";

const RootStack = createNativeStackNavigator({
  initialRouteName: "Home",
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
