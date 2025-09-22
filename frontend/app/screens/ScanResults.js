import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';

const SCAN_RESULT_PATH = (id) => `/scan/result/${id}`;

export default function ScanDetailsPage({ route }) {
  const { id } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scan, setScan] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setError(null);
        const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
        const token = await SecureStore.getItemAsync('authToken');

        if (!baseUrl || !token) throw new Error('Server URL or authentication not configured');

        const res = await fetch(`${baseUrl}${SCAN_RESULT_PATH(id)}`, {
          headers: { Cookie: `auth=${token}` },
        });
        const text = await res.text().catch(() => '');
        if (!res.ok) throw new Error(`${res.status} ${text}`);
        setScan(JSON.parse(text));
      } catch (e) {
        setError(e?.message || 'Failed to load scan');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  return (
    <Screen style={styles.container}>
      {/* 🔹 Header bar with back button and title */}
      <View style={styles.topBar}>
        <BackButton fallbackRoute="Scans" />
        <Text style={styles.topTitle}>Scan #{id}</Text>
      </View>

      {loading && <ActivityIndicator size="large" />}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {scan && (
        <View style={styles.section}>
          <Text style={styles.meta}>
            Target: {scan.target || '—'}   {'  '} Mode: {scan.mode || '—'}
          </Text>
          <Text style={styles.meta}>
            Started:{' '}
            {scan.started ? new Date(scan.started).toLocaleString() : '—'}
          </Text>
          <Text style={styles.meta}>
            Finished:{' '}
            {scan.finished ? new Date(scan.finished).toLocaleString() : '—'}
          </Text>

          <Text style={[styles.heading, { marginTop: 16 }]}>Devices</Text>
          <FlatList
            data={Array.isArray(scan.hosts) ? scan.hosts : []}
            keyExtractor={(item, idx) =>
              `${item?.ipv4 || item?.hostname || 'host'}-${idx}`
            }
            renderItem={({ item, index }) => {
              const parts = [];
              if (item?.ipv4) parts.push(`IPv4: ${item.ipv4}`);
              if (item?.os) parts.push(`OS: ${item.os}`);
              if (Array.isArray(item?.ports) && item.ports.length) {
                parts.push(`Open: ${item.ports.join(', ')}`);
              }
              return (
                <View style={styles.card}>
                  <Text style={styles.title}>
                    Device {index + 1} — {item?.hostname || item?.ipv4 || 'unknown'}
                  </Text>
                  <Text style={styles.sub}>
                    {parts.join('  |  ') || 'No details'}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={<Text>No devices found.</Text>}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    padding: 16,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  topTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  section: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 16,
    gap: 8,
  },
  meta: {
    color: '#111',
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#e9eef7',
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
  },
  title: {
    fontWeight: 'bold',
  },
  sub: {
    color: '#333',
    marginTop: 4,
  },
  error: {
    color: 'maroon',
    marginTop: 8,
  },
});
