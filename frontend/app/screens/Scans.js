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
import * as SecureStore from 'expo-secure-store';
import Screen from '../components/Screen';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';
import TopBar from '../components/TopBar';
import { colors, spacing, typography, commonStyles } from '../theme';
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

          <ScanButton title="Scan" onPress={() => {}} disabled={true} />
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

const styles = StyleSheet.create({
  container: {
    ...commonStyles.container,
  },
  base: {
    alignItems: 'center',
  },
  form: {
    ...commonStyles.cardFull,
    gap: spacing.sm + 2,
  },
  modeRow: {
    alignSelf: 'stretch',
    ...commonStyles.flexRowCenter,
    gap: spacing.sm + 2,
  },
  modeLabel: {
    fontWeight: 'bold',
  },
  segment: {
    ...commonStyles.flexRow,
    backgroundColor: colors.scanBackground,
    borderRadius: 20,
    padding: spacing.xs,
  },
  segmentBtn: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm + spacing.xs + 2,
    borderRadius: spacing.md,
  },
  segmentBtnActive: {
    backgroundColor: colors.scanActive,
  },
  segmentText: {
    color: colors.textDark,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: colors.white,
  },
  modeHint: {
    ...typography.caption,
    color: colors.text,
    alignSelf: 'flex-start',
  },
  headerRow: {
    alignSelf: 'stretch',
    ...commonStyles.flexRowBetween,
  },
  heading: {
    ...typography.titleSmall,
    marginBottom: spacing.sm + 2,
  },
  subheading: {
    ...typography.body,
    fontWeight: 'bold',
    marginBottom: spacing.sm + 2,
    textAlign: 'center',
  },
  errorText: {
    color: colors.error,
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  historyList: {
    maxHeight: 300,
    alignSelf: 'stretch',
  },
});

