import { useState } from 'react';
import {
  View,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import { Button } from '../@/components/ui/button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Screen from '../components/Screen';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Input } from '../@/components/ui/input';
import { Text as UIText } from '../@/components/ui/text';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';
import TopBar from '../components/TopBar';
import { useScanHistory } from '../hooks/useApi';
export default function Scans() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [firstIP, setFirstIP] = useState('');
  const [lastIP, setLastIP] = useState('');
  const [scanMode, setScanMode] = useState('quick');

  const {
    data: history,
    error,
    isLoading: loading,
    mutate: refreshHistory,
  } = useScanHistory();
  const historyArray = Array.isArray(history) ? history : [];

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Scans"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <View className="px-lg -mr-2 -ml-2 flex-1">
        <View className="bg-surface rounded-lg p-lg mb-lg gap-sm">
          <UIText className="text-body font-bold mb-sm text-center">
            Enter your IP address or IP address range
          </UIText>

          <Input
            className="bg-white"
            placeholder="Enter the first IP address"
            value={firstIP}
            onChangeText={setFirstIP}
          />
          <Input
            className="bg-white"
            placeholder="Enter the last IP address (optional)"
            value={lastIP}
            onChangeText={setLastIP}
          />

          <View className="flex-row items-center gap-sm">
            <UIText className="font-bold">Scan Mode:</UIText>
            <View className="flex-row bg-scan-background rounded-2xl p-xs">
              {['quick', 'full'].map((mode) => (
                <TouchableOpacity
                  key={mode}
                  className={`py-xs px-sm rounded-md ${
                    scanMode === mode ? 'bg-scan-active' : ''
                  }`}
                  onPress={() => setScanMode(mode)}
                >
                  <UIText
                    className={`font-semibold ${
                      scanMode === mode ? 'text-white' : 'text-text-dark'
                    }`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </UIText>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <UIText className="text-caption">
            Quick = basic scan • Full = comprehensive scan
          </UIText>

          <ScanButton title="Scan" onPress={() => {}} disabled={true} />
          {error ? (
            <UIText className="text-status-error mt-sm">
              {error.message || error}
            </UIText>
          ) : null}
        </View>

        <View className="bg-surface rounded-lg flex-1 p-lg mb-lg gap-sm">
          <View className="flex-row justify-between items-center">
            <UIText className="text-title-small font-bold mb-sm">
              Previous Scans
            </UIText>
            <Button variant="ghost" size="icon" onPress={refreshHistory}>
              <MaterialCommunityIcons name="refresh" size={22} />
            </Button>
          </View>

          {loading && <ActivityIndicator size="large" />}

          {!loading && (
            <FlatList
              data={historyArray}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{
                paddingBottom:
                  80 +
                  Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4) +
                  24,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={loading}
                  onRefresh={refreshHistory}
                />
              }
              renderItem={({ item }) => {
                const started = new Date(item.started_at);
                const finished = item.completed_at
                  ? new Date(item.completed_at)
                  : null;
                const duration =
                  finished && !isNaN(finished) && !isNaN(started)
                    ? Math.max(1, Math.round((finished - started) / 1000))
                    : null;

                // Extract metadata for display
                const metadata = item.scan_metadata || {};
                const target =
                  metadata.target || metadata.ip_range || 'Unknown';

                const subtitle = [
                  `${item.scanner_source}`,
                  `${target}`,
                  !isNaN(started) &&
                    `${started.toLocaleDateString()} ${started.toLocaleTimeString()}`,
                  duration && `${duration}s`,
                  `${item.total_hosts} hosts`,
                  item.total_cves > 0 && `${item.total_cves} CVEs`,
                ]
                  .filter(Boolean)
                  .join(' • ');

                return (
                  <PreviousScan
                    title={item.scan_name || `Scan #${item.id}`}
                    subtitle={subtitle}
                    status={item.status}
                  />
                );
              }}
              ListEmptyComponent={
                <UIText className="text-center py-lg">
                  No previous scans yet.
                </UIText>
              }
            />
          )}
        </View>
      </View>
      <Taskbar />
    </Screen>
  );
}
