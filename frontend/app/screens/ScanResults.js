import { useEffect, useState } from 'react';
import {
  View,
  Text,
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
    <Screen className="bg-background flex-1">
      {/* 🔹 Header bar with back button and title */}
      <View className="flex-row items-center mb-sm">
        <BackButton fallbackRoute="Scans" />
        <Text className="text-white text-title font-bold ml-sm">Scan #{id}</Text>
      </View>

      {loading && <ActivityIndicator size="large" />}

      {error ? <Text className="text-status-error mt-sm">{error}</Text> : null}

      {scan && (
        <View className="bg-surface rounded-lg p-md gap-sm">
          <Text className="text-text">
            Target: {scan.target || '—'}   {'  '} Mode: {scan.mode || '—'}
          </Text>
          <Text className="text-text">
            Started:{' '}
            {scan.started ? new Date(scan.started).toLocaleString() : '—'}
          </Text>
          <Text className="text-text">
            Finished:{' '}
            {scan.finished ? new Date(scan.finished).toLocaleString() : '—'}
          </Text>

          <Text className="text-body-large font-bold mt-4">Devices</Text>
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
                <View className="bg-scan-light-background rounded-md p-sm mt-sm">
                  <Text className="font-bold">
                    Device {index + 1} — {item?.hostname || item?.ipv4 || 'unknown'}
                  </Text>
                  <Text className="text-text mt-xs">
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

