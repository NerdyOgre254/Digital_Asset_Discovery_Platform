import { useEffect, useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  RefreshControl,
} from 'react-native';
import Screen from '../components/Screen';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';
import TopBar from '../components/TopBar';
import ScanDetails from './ScanDetails';

const BASE = process.env.EXPO_PUBLIC_SCANNER_API;
const API_PATHS = {
  start: '/scan/start',
  history: '/scan/history',
  result: (id) => `/scan/result/${id}`,
};

const fetchAPI = async (path) => {
  const response = await fetch(`${BASE}${path}`);
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`${path} failed: ${response.status} ${text}`);
  }
  return response.json();
};

function ScansPage() {
  const navigation = useNavigation();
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

  const startScan = async () => {
    try {
      setError(null);
      setLoading(true);

      if (!BASE) throw new Error('Scanner API not configured');
      if (!firstIP.trim()) throw new Error('Please enter an IP address');

      const payload = {
        first_ip: firstIP.trim(),
        last_ip: lastIP.trim() || undefined,
        mode: scanMode,
      };

      const response = await fetch(`${BASE}${API_PATHS.start}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(`Scan failed: ${response.status} ${text}`);
      }

      await loadHistory();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Scans"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <View style={styles.base}>
    
        <View style={styles.form}>
          <Text style={styles.subheading}>Enter your IP address or IP address range</Text>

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

          
          <View style={styles.modeRow}>
            <Text style={styles.modeLabel}>Scan Mode:</Text>
            <View style={styles.segment}>
              {['quick', 'full'].map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={[styles.segmentBtn, scanMode === mode && styles.segmentBtnActive]}
                  onPress={() => setScanMode(mode)}
                >
                  <Text style={[styles.segmentText, scanMode === mode && styles.segmentTextActive]}>
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <Text style={styles.modeHint}>Quick = basic scan • Full = comprehensive scan</Text>

          <ScanButton title="Scan" onPress={startScan} disabled={loading} />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

      
        <View style={styles.form}>
          <View style={styles.headerRow}>
            <Text style={styles.heading}>Previous Scans</Text>
            <TouchableOpacity onPress={loadHistory} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons name="refresh" size={22} />
            </TouchableOpacity>
          </View>

          {loading && <ActivityIndicator size="large" />}

          {!loading && (
            <FlatList
              style={styles.historyList}
              data={history}
              keyExtractor={(item) => String(item.id)}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              renderItem={({ item }) => {
                const started = new Date(item.started);
                const finished = new Date(item.finished);
                const duration = !isNaN(finished) && !isNaN(started)
                  ? Math.max(1, Math.round((finished - started) / 1000))
                  : null;

                const subtitle = [
                  item.target && `Target: ${item.target}`,
                  item.mode && `Mode: ${item.mode}`,
                  !isNaN(started) && `Started: ${started.toLocaleString()}`,
                  duration && `Duration: ${duration}s`,
                  `Hosts: ${item.count}`,
                ].filter(Boolean).join(' • ');

                return (
                  <PreviousScan
                    title={`Scan #${item.id}`}
                    subtitle={subtitle}
                    onPress={() => navigation.navigate('ScanDetails', { id: item.id })}
                    onExpand={() => navigation.navigate('ScanDetails', { id: item.id })}
                    onDownload={async () => {
                      try {
                        await fetchAPI(API_PATHS.result(item.id));
                      } catch (e) {
                        // Handle download error silently
                      }
                    }}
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

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  base: {
    alignItems: 'center',
  },
  form: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: '100%',
    maxWidth: 370,
    gap: 10,
  },
  modeRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modeLabel: {
    fontWeight: 'bold',
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#d9e6f7',
    borderRadius: 20,
    padding: 4,
  },
  segmentBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  segmentBtnActive: {
    backgroundColor: '#2f7bdc',
  },
  segmentText: {
    color: '#245',
    fontWeight: '600',
  },
  segmentTextActive: {
    color: 'white',
  },
  modeHint: {
    fontSize: 12,
    color: '#333',
    alignSelf: 'flex-start',
  },
  headerRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subheading: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    color: '#d32f2f',
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  historyList: {
    maxHeight: 300,
    alignSelf: 'stretch',
  },
});

const ScansStack = createNativeStackNavigator({
  initialRouteName: "ScansList",
  screenOptions: { headerShown: false },
  screens: {
    ScansList: ScansPage,
    ScanDetails: ScanDetails,
  },
});

export default function Scans() {
  return <ScansStack.Navigator />;
}
