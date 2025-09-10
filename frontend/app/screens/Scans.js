import { useEffect, useState, useCallback } from 'react';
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
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';

const BASE = process.env.EXPO_PUBLIC_SCANNER_API;
const SCAN_START_PATH = '/scan/start';
const SCAN_HISTORY_PATH = '/scan/history';
const SCAN_RESULT_PATH = (id) => `/scan/result/${id}`;

async function getScanHistory() {
  const res = await fetch(`${BASE}${SCAN_HISTORY_PATH}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GET ${SCAN_HISTORY_PATH} ${res.status}: ${text}`);
  }
  return res.json();
}

async function getScanResultById(id) {
  const res = await fetch(`${BASE}${SCAN_RESULT_PATH(id)}`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GET ${SCAN_RESULT_PATH(id)} ${res.status}: ${text}`);
  }
  return res.json();
}

function TopBar({ title = 'Scans', onBack, onNotifications, onSettings }) {
  return (
    <View style={styles.topBar}>
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      <Text style={styles.topTitle}>{title}</Text>
      <View style={[styles.side, styles.rightIcons]}>
        <TouchableOpacity onPress={onNotifications} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="bell-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSettings} style={{ marginLeft: 20 }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="cog-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ScansPage() {
  const navigation = useNavigation();

  const [firstIP, setFirstIP] = useState('');
  const [lastIP, setLastIP]   = useState('');
  const [scanMode, setScanMode] = useState('quick'); 

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      setError(null);
      const hist = await getScanHistory();
      setHistory(Array.isArray(hist) ? hist : []);
    } catch (e) {
      setError(e?.message || 'Failed to load history');
      setHistory([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const onRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const startScan = async () => {
    try {
      setError(null);
      setLoading(true);
      if (!BASE) throw new Error('EXPO_PUBLIC_SCANNER_API is not set');

      const clean = (s) => (s || '').trim();
      const f = clean(firstIP);
      const l = clean(lastIP);
      if (!f) throw new Error('Please enter at least a first IP (e.g., 192.168.0.1 or 192.168.0.0/24)');

      const payload = { first_ip: f, last_ip: l || undefined, mode: scanMode };
      const res = await fetch(`${BASE}${SCAN_START_PATH}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const text = await res.text().catch(() => '');
      if (!res.ok) throw new Error(`Start failed: ${res.status} ${text}`);

      await loadHistory();
    } catch (e) {
      setError(e.message || 'Failed to start scan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Scans"
        onBack={() => navigation.goBack()}
        onNotifications={() => console.log('Notifications tapped')}
        onSettings={() => console.log('Settings tapped')}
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
            <Text style={styles.modeLabel}>Mode:</Text>
            <View style={styles.segment}>
              <TouchableOpacity
                style={[styles.segmentBtn, scanMode === 'quick' && styles.segmentBtnActive]}
                onPress={() => setScanMode('quick')}
              >
                <Text style={[styles.segmentText, scanMode === 'quick' && styles.segmentTextActive]}>
                  Quick
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentBtn, scanMode === 'full' && styles.segmentBtnActive]}
                onPress={() => setScanMode('full')}
              >
                <Text style={[styles.segmentText, scanMode === 'full' && styles.segmentTextActive]}>
                  Full
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.modeHint}>
            Quick = fast scan Full = thorough scan
          </Text>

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
                const when = isNaN(started) ? '' : started.toLocaleString();
                const durMs = isNaN(finished) || isNaN(started) ? null : (finished - started);
                const durSec = durMs != null ? Math.max(1, Math.round(durMs / 1000)) : null;

                const subtitleParts = [
                  item.target ? `Target: ${item.target}` : '',
                  item.mode ? `Mode: ${item.mode}` : '',
                  when ? `Started: ${when}` : '',
                  durSec != null ? `Duration: ${durSec}s` : '',
                  `Hosts: ${item.count}`,
                ].filter(Boolean);

                return (
                  <PreviousScan
                    title={`Scan #${item.id}`}
                    subtitle={subtitleParts.join('  |  ')}
                    onPress={() => navigation.navigate('ScanDetails', { id: item.id })}
                    onExpand={() => navigation.navigate('ScanDetails', { id: item.id })}
                    onDownload={async () => {
                      try { await getScanResultById(item.id); } catch {}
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
  base: { alignItems: 'center' },
  container: { backgroundColor: '#48585fff', flex: 1, paddingHorizontal: 16, paddingTop: 12 },

  form: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    justifyContent: 'center',
    padding: 20,
    marginBottom: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: 370,
    gap: 10,
  },

 
  modeRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modeLabel: { fontWeight: 'bold' },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#d9e6f7',
    borderRadius: 999,
    padding: 4,
  },
  segmentBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  segmentBtnActive: {
    backgroundColor: '#2f7bdc',
  },
  segmentText: { color: '#245', fontWeight: '600' },
  segmentTextActive: { color: 'white' },
  modeHint: { fontSize: 12, color: '#1b1b1b', alignSelf: 'flex-start' },

  headerRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  rightIcons: { justifyContent: 'flex-end' },
  side: { alignItems: 'center', flexDirection: 'row', width: 100 },
  subheading: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  topBar: { alignItems: 'center', flexDirection: 'row', marginBottom: 16, minHeight: 48 },
  topTitle: { color: '#fff', flex: 1, fontSize: 26, fontWeight: 'bold', textAlign: 'center' },
  errorText: { color: 'maroon', marginTop: 8, alignSelf: 'flex-start' },

  historyList: {
    maxHeight: 300,
    alignSelf: 'stretch',
  },
});
