import 'react-native-url-polyfill/auto';
import { createStaticNavigation } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from "./screens/LoginScreen";
import LoginPage from "./screens/LoginPage";
import ForgotPass from "./screens/ForgotPass";
import FirstSetupScreen from "./screens/FirstSetup";
import Dashboard from "./screens/Dashboard";
import Home from "./screens/Home";
import Assets from './screens/Assets';
import ShowRisks from './screens/ShowRisks';
import Map from './screens/Map';
import Scans from "./screens/Scans";

const RootStack = createNativeStackNavigator({
  initialRouteName: "Home",
  screenOptions: { headerShown: false },
  screens: {
    Home: { screen: LoginScreen },
    Login: LoginPage,
    ForgotPass: ForgotPass,
    FirstSetup: FirstSetupScreen,
    HomePage: Home,
    Dashboard: Dashboard,
    Scans: Scans,
    Assets: Assets,
    Risks: ShowRisks,
    Map: Map,
  },
});

const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return (
    <SafeAreaProvider>
      <Navigation />
    </SafeAreaProvider>
  );
}
