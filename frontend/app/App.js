import 'react-native-url-polyfill/auto';
import './global.css';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import LoginScreen from './screens/LoginScreen';
import LoginPage from './screens/LoginPage';
import ForgotPass from './screens/ForgotPass';
import FirstSetupScreen from './screens/FirstSetup';
import Dashboard from './screens/Dashboard';
import Home from './screens/Home';
import Assets from './screens/Assets';
import ShowRisks from './screens/ShowRisks';
import Map from './screens/Map';
import Scans from './screens/Scans';
import CVEDetail from './screens/CVEDetail';
import ScanResults from './screens/ScanResults';
import DeviceDetails from './screens/DeviceDetails';

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Home',
  screenOptions: { headerShown: false },
  screens: {
    Home: { screen: LoginScreen },
    Login: LoginPage,
    ForgotPass: ForgotPass,
    FirstSetup: FirstSetupScreen,
    HomePage: Home,
    Dashboard: Dashboard,
    Scans: Scans,
    ScanResults: ScanResults,
    Assets: Assets,
    DeviceDetails: DeviceDetails,
    Risks: ShowRisks,
    CVEDetail: CVEDetail,
    Map: Map,
  },
});

const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return (
    <SafeAreaProvider>
      <Navigation />
      <Toast />
    </SafeAreaProvider>
  );
}
