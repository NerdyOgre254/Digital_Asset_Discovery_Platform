import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';

import Screen from '../components/Screen';
import BackButton from '../components/BackButton';

const SEVERITY_COLORS = {
  LOW: '#22c55e',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#dc2626',
};

function SeverityBadge({ level }) {
  const bg = SEVERITY_COLORS[level] ?? '#d1d5db';
  return (
    <View className="px-sm py-xs rounded-xs mr-sm" style={{ backgroundColor: bg }}>
      <Text className="text-white text-caption font-bold">{level}</Text>
    </View>
  );
}

function CVERow({ item, onPress }) {
  return (
    <TouchableOpacity className="flex-row items-center bg-overlay p-sm rounded-md" onPress={() => onPress(item)}>
      <View className="flex-1 mr-sm">
        <Text className="text-text-dark text-body-small font-bold mb-xs">{item.id}</Text>
        <Text className="text-text-light text-caption mb-xs" numberOfLines={2}>
          {item.description}
        </Text>
        <Text className="text-text-secondary text-caption">Score: {item.base_score}/10</Text>
      </View>
      <SeverityBadge level={item.base_severity} />
      <MaterialCommunityIcons name="chevron-right" size={20} color="#9ca3af" />
    </TouchableOpacity>
  );
}

function TopBar({ title, onBack }) {
  return (
    <View className="flex-row items-center min-h-12 mb-4">
      <View className="w-25 flex-row items-center">
        <BackButton label="< Back" onPress={onBack} />
      </View>
      <Text className="text-title-large flex-1 text-center font-bold">{title}</Text>
      <View className="w-25 flex-row items-center justify-end" />
    </View>
  );
}

export default function DeviceDetails() {
  const navigation = useNavigation();
  const route = useRoute();
  const { device } = route.params;

  const [cves, setCves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadDeviceCVEs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setError('Missing authentication or server configuration');
        return;
      }

      const response = await fetch(`${baseUrl}/access/devices/${device.id}/cves`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        setError(`Failed to load CVEs: ${response.status}`);
        return;
      }

      const cvesData = await response.json();
      setCves(cvesData || []);
    } catch {
      setError('Failed to load device CVEs');
    } finally {
      setLoading(false);
    }
  }, [device.id]);

  useEffect(() => {
    loadDeviceCVEs();
  }, [loadDeviceCVEs]);

  const handleCVEPress = (cve) => {
    navigation.navigate('CVEDetail', { cve });
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Device Details"
        onBack={() => navigation.goBack()}
      />

      <ScrollView className="flex-1">
        <View className="bg-surface rounded-lg m-lg p-lg">
          <View className="flex-row items-center mb-lg">
            <View className="w-16 h-16 rounded-lg bg-text-dark items-center justify-center mr-md">
              <MaterialCommunityIcons name="laptop" size={32} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-text-dark text-title-small font-bold mb-xs">
                {device.hostname || device.name || 'Unknown Device'}
              </Text>
              <Text className="text-text-light text-body mb-0.5">
                {device.ipfour || device.ip || 'No IP'}
              </Text>
              {device.os && (
                <Text className="text-text-secondary text-body-small">OS: {device.os}</Text>
              )}
            </View>
          </View>

          {device.ports && Array.isArray(device.ports) && device.ports.length > 0 && (
            <View className="mb-lg">
              <Text className="text-text-dark text-body font-bold mb-sm uppercase">Open Ports</Text>
              <Text className="text-text-light text-body-small font-mono bg-overlay p-sm rounded-xs">
                {device.ports.join(', ')}
              </Text>
            </View>
          )}

          <View className="mb-lg">
            <View className="flex-row justify-between items-center mb-sm">
              <Text className="text-text-dark text-body font-bold uppercase">Vulnerabilities</Text>
              <TouchableOpacity onPress={loadDeviceCVEs} disabled={loading}>
                <MaterialCommunityIcons
                  name={loading ? 'loading' : 'refresh'}
                  size={20}
                  color="#374151"
                />
              </TouchableOpacity>
            </View>

            {loading && (
              <View className="flex-row items-center justify-center gap-sm py-sm">
                <ActivityIndicator size="small" />
                <Text className="text-text-light text-body-small">Loading CVEs...</Text>
              </View>
            )}

            {error && (
              <Text className="text-status-error text-body-small italic">{error}</Text>
            )}

            {!loading && !error && cves.length === 0 && (
              <Text className="text-text-secondary text-body-small italic">No vulnerabilities found</Text>
            )}

            {!loading && !error && cves.length > 0 && (
              <FlatList
                data={cves}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <CVERow item={item} onPress={handleCVEPress} />
                )}
                ItemSeparatorComponent={() => <View className="h-sm" />}
                scrollEnabled={false}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

