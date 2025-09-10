import { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';
import { getScans } from '../lib/api';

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
  const [lastIP, setLastIP] = useState('');
  const [hosts, setHosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getScans();
        if (!cancelled) setHosts(Array.isArray(data?.hosts) ? data.hosts : []);
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load scans');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const startScan = () => {
    // Stub: your Go scanner runs separately and posts results to the backend.
    // If you later add POST /scan/start, call it here with { firstIP, lastIP }.
    console.log('Scan pressed', { firstIP, lastIP });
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
        {/* Scan form */}
        <View style={styles.form}>
          <Text style={styles.subheading}>Enter your IP address or IP address range</Text>

          <InputField
            placeholder="Enter the first IP address"
            value={firstIP}
            onChangeText={setFirstIP}
          />
          <InputField
            placeholder="Enter the last IP address"
            value={lastIP}
            onChangeText={setLastIP}
          />

          <ScanButton title="Scan" onPress={startScan} />
        </View>

        {/* Previous scans from backend */}
        <View style={styles.form}>
          <Text style={styles.heading}>Previous Scans</Text>

          {loading && <ActivityIndicator size="large" />}

          {error ? (
            <Text style={{ color: 'maroon', marginTop: 8 }}>{error}</Text>
          ) : null}

          {!loading && !error && hosts.length === 0 ? (
            <Text>No scans found yet. Run the scanner and then refresh.</Text>
          ) : null}

          {!loading && !error && hosts.length > 0 && (
            <FlatList
              style={{ alignSelf: 'stretch' }}
              data={hosts}
              keyExtractor={(item, idx) => `${item?.ipv4 || item?.hostname || 'host'}-${idx}`}
              renderItem={({ item, index }) => {
                const subtitleParts = [];
                if (item?.ipv4) subtitleParts.push(`IPv4: ${item.ipv4}`);
                if (item?.os) subtitleParts.push(`OS: ${item.os}`);
                if (Array.isArray(item?.ports) && item.ports.length) {
                  subtitleParts.push(`Open: ${item.ports.join(', ')}`);
                }
                const subtitle = subtitleParts.join('  |  ');

                return (
                  <PreviousScan
                    title={`Host ${index + 1} — ${item?.hostname || item?.ipv4 || 'unknown'}`}
                    subtitle={subtitle}
                  />
                );
              }}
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
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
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
  heading: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  rightIcons: { justifyContent: 'flex-end' },
  side: { alignItems: 'center', flexDirection: 'row', width: 100 },
  subheading: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  topBar: { alignItems: 'center', flexDirection: 'row', marginBottom: 16, minHeight: 48 },
  topTitle: { color: '#fff', flex: 1, fontSize: 26, fontWeight: 'bold', textAlign: 'center' },
});
