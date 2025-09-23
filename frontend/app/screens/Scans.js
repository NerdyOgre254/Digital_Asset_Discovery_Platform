import { useEffect, useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import Screen from '../components/Screen';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';
import TopBar from '../components/TopBar';
const API_PATHS = {
  start: '/scan/start',
  history: '/scan/history',
};

const fetchAPI = async (path) => {
  const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
  const token = await SecureStore.getItemAsync('authToken');

  if (!baseUrl || !token) {
    throw new Error('Server URL or authentication not configured');
  }

  const response = await fetch(`${baseUrl}${path}`, {
    headers: { Cookie: `auth=${token}` },
  });
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`${path} failed: ${response.status} ${text}`);
  }
  return response.json();
};

export default function Scans() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [firstIP, setFirstIP] = useState('');
  const [lastIP, setLastIP] = useState('');
  const [scanMode, setScanMode] = useState('quick');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = async () => {
    try {
      setError(null);
      const data = await fetchAPI(API_PATHS.history);
      setHistory(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
      setHistory([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };


  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Scans"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <View className="items-center">

        <View className="bg-surface rounded-lg p-lg m-lg w-full items-center gap-sm">
          <Text className="text-text text-body font-bold mb-sm text-center">Enter your IP address or IP address range</Text>

          <InputField
            placeholder="Enter the first IP address"
            value={firstIP}
            onChangeText={setFirstIP}
          />
          <InputField
            placeholder="Enter the last IP address (optional)"
            value={lastIP}
            onChangeText={setLastIP}
          />


          <View className="self-stretch flex-row items-center gap-sm">
            <Text className="font-bold">Scan Mode:</Text>
            <View className="flex-row bg-scan-background rounded-2xl p-xs">
              {['quick', 'full'].map((mode) => (
                <TouchableOpacity
                  key={mode}
                  className={`py-xs px-sm rounded-md ${
                    scanMode === mode ? 'bg-scan-active' : ''
                  }`}
                  onPress={() => setScanMode(mode)}
                >
                  <Text className={`font-semibold ${
                    scanMode === mode ? 'text-white' : 'text-text-dark'
                  }`}>
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <Text className="text-text text-caption self-start">Quick = basic scan • Full = comprehensive scan</Text>

          <ScanButton title="Scan" onPress={() => {}} disabled={true} />
          {error ? <Text className="text-status-error mt-sm self-start">{error}</Text> : null}
        </View>


        <View className="bg-surface rounded-lg p-lg m-lg w-full items-center gap-sm">
          <View className="self-stretch flex-row justify-between items-center">
            <Text className="text-text text-title-small font-bold mb-sm">Previous Scans</Text>
            <TouchableOpacity onPress={loadHistory} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="refresh" size={22} />
            </TouchableOpacity>
          </View>

          {loading && <ActivityIndicator size="large" />}

          {!loading && (
            <FlatList
              className="max-h-75 self-stretch"
              data={history}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{
                paddingBottom: 80 + Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4) + 24
              }}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              renderItem={({ item }) => {
                const started = new Date(item.started_at);
                const finished = item.completed_at ? new Date(item.completed_at) : null;
                const duration = finished && !isNaN(finished) && !isNaN(started)
                  ? Math.max(1, Math.round((finished - started) / 1000))
                  : null;

                // Extract metadata for display
                const metadata = item.scan_metadata || {};
                const target = metadata.target || metadata.ip_range || 'Unknown';

                const subtitle = [
                  `${item.scanner_source}`,
                  `${target}`,
                  !isNaN(started) && `${started.toLocaleDateString()} ${started.toLocaleTimeString()}`,
                  duration && `${duration}s`,
                  `${item.total_hosts} hosts`,
                  item.total_cves > 0 && `${item.total_cves} CVEs`,
                ].filter(Boolean).join(' • ');

                return (
                  <PreviousScan
                    title={item.scan_name || `Scan #${item.id}`}
                    subtitle={subtitle}
                    status={item.status}
                  />
                );
              }}
              ListEmptyComponent={<Text>No previous scans yet.</Text>}
            />
          )}
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}


