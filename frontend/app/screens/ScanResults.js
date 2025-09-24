import { View, Text, ActivityIndicator, FlatList } from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useScanResult } from '../hooks/useApi';

export default function ScanDetailsPage({ route }) {
  const { id } = route.params || {};
  const { data: scan, error, isLoading } = useScanResult(id);

  return (
    <Screen className="bg-background flex-1">
      {/* 🔹 Header bar with back button and title */}
      <View className="flex-row items-center mb-sm">
        <BackButton fallbackRoute="Scans" />
        <Text className="text-white text-title font-bold ml-sm">
          Scan #{id}
        </Text>
      </View>

      {isLoading && <ActivityIndicator size="large" />}

      {error ? (
        <Text className="text-status-error mt-sm">{error.message}</Text>
      ) : null}

      {scan && (
        <View className="bg-surface rounded-lg p-md gap-sm">
          <Text className="text-text">
            Target: {scan.target || '—'} {'  '} Mode: {scan.mode || '—'}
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
                    Device {index + 1} —{' '}
                    {item?.hostname || item?.ipv4 || 'unknown'}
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
