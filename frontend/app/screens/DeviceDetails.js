import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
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
  LOW: '#4caf50',
  MEDIUM: '#ff9800',
  HIGH: '#f44336',
  CRITICAL: '#b71c1c',
};

function SeverityBadge({ level }) {
  const bg = SEVERITY_COLORS[level] ?? '#607d8b';
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={styles.badgeText}>{level}</Text>
    </View>
  );
}

function CVERow({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.cveRow} onPress={() => onPress(item)}>
      <View style={styles.cveInfo}>
        <Text style={styles.cveId}>{item.id}</Text>
        <Text style={styles.cveDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.cveScore}>Score: {item.base_score}/10</Text>
      </View>
      <SeverityBadge level={item.base_severity} />
      <MaterialCommunityIcons name="chevron-right" size={20} color="#666" />
    </TouchableOpacity>
  );
}

function TopBar({ title, onBack }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.side}>
        <BackButton label="< Back" onPress={onBack} />
      </View>
      <Text style={styles.topTitle}>{title}</Text>
      <View style={[styles.side, styles.right]} />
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
    } catch (err) {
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
    <Screen style={styles.container}>
      <TopBar
        title="Device Details"
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.scrollContainer}>
        <View style={styles.card}>
          <View style={styles.deviceHeader}>
            <View style={styles.deviceIcon}>
              <MaterialCommunityIcons name="laptop" size={32} color="#fff" />
            </View>
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceName}>
                {device.hostname || device.name || 'Unknown Device'}
              </Text>
              <Text style={styles.deviceIp}>
                {device.ipfour || device.ip || 'No IP'}
              </Text>
              {device.os && (
                <Text style={styles.deviceOs}>OS: {device.os}</Text>
              )}
            </View>
          </View>

          {device.ports && Array.isArray(device.ports) && device.ports.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Open Ports</Text>
              <Text style={styles.portsList}>
                {device.ports.join(', ')}
              </Text>
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Vulnerabilities</Text>
              <TouchableOpacity onPress={loadDeviceCVEs} disabled={loading}>
                <MaterialCommunityIcons
                  name={loading ? 'loading' : 'refresh'}
                  size={20}
                  color="#2b3338"
                />
              </TouchableOpacity>
            </View>

            {loading && (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="small" />
                <Text style={styles.loadingText}>Loading CVEs...</Text>
              </View>
            )}

            {error && (
              <Text style={styles.errorText}>{error}</Text>
            )}

            {!loading && !error && cves.length === 0 && (
              <Text style={styles.noCVEsText}>No vulnerabilities found</Text>
            )}

            {!loading && !error && cves.length > 0 && (
              <FlatList
                data={cves}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <CVERow item={item} onPress={handleCVEPress} />
                )}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                scrollEnabled={false}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#48585fff',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  scrollContainer: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    marginBottom: 16,
  },
  side: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    justifyContent: 'flex-end',
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  deviceIcon: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#2b3338',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1d2a33',
    marginBottom: 4,
  },
  deviceIp: {
    fontSize: 16,
    color: '#283a45',
    marginBottom: 2,
  },
  deviceOs: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1d2a33',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  portsList: {
    fontSize: 14,
    color: '#283a45',
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 8,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
  loadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  loadingText: {
    color: '#283a45',
    fontSize: 14,
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
    fontStyle: 'italic',
  },
  noCVEsText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  cveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 12,
    borderRadius: 8,
  },
  cveInfo: {
    flex: 1,
    marginRight: 12,
  },
  cveId: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1d2a33',
    marginBottom: 4,
  },
  cveDescription: {
    fontSize: 12,
    color: '#283a45',
    marginBottom: 4,
  },
  cveScore: {
    fontSize: 12,
    color: '#666',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 10,
  },
  separator: {
    height: 8,
  },
});