import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';

import Screen from '../components/Screen';
import BackButton from '../components/BackButton';

const SEVERITY_COLORS = {
  LOW:      '#4caf50',
  MEDIUM:   '#ff9800',
  HIGH:     '#f44336',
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

export default function CVEDetail() {
  const navigation = useNavigation();
  const route = useRoute();
  const { cve } = route.params;

  const [affectedDevices, setAffectedDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAffectedDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setError('Missing authentication or server configuration');
        return;
      }

      const response = await fetch(`${baseUrl}/access/cves/${cve.id}/devices`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        setError(`Failed to load affected devices: ${response.status}`);
        return;
      }

      const devices = await response.json();
      setAffectedDevices(devices || []);
    } catch (err) {
      setError('Failed to load affected devices');
    } finally {
      setLoading(false);
    }
  }, [cve.id]);

  useEffect(() => {
    loadAffectedDevices();
  }, [loadAffectedDevices]);

  return (
    <Screen style={styles.container}>
      <TopBar title="CVE Details" onBack={() => navigation.goBack()} />

      <ScrollView style={styles.scrollContainer}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.cveId}>{cve.id}</Text>
            <SeverityBadge level={cve.base_severity} />
          </View>

          <View style={styles.scoreSection}>
            <Text style={styles.sectionTitle}>CVSS Score</Text>
            <Text style={styles.score}>{cve.base_score}/10</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{cve.description}</Text>
          </View>

          {cve.vector_string && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Attack Vector</Text>
              <Text style={styles.vectorString}>{cve.vector_string}</Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Timeline</Text>
            <Text style={styles.dateText}>
              Published: {new Date(cve.published_date).toLocaleDateString()}
            </Text>
            <Text style={styles.dateText}>
              Modified: {new Date(cve.modified_date).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Affected Devices</Text>
              <TouchableOpacity onPress={loadAffectedDevices} disabled={loading}>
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
                <Text style={styles.loadingText}>Loading devices...</Text>
              </View>
            )}

            {error && (
              <Text style={styles.errorText}>{error}</Text>
            )}

            {!loading && !error && affectedDevices.length === 0 && (
              <Text style={styles.noDevicesText}>No affected devices found</Text>
            )}

            {!loading && !error && affectedDevices.length > 0 && (
              <View style={styles.devicesList}>
                {affectedDevices.map((device, index) => (
                  <View key={index} style={styles.deviceRow}>
                    <View style={styles.deviceIcon}>
                      <MaterialCommunityIcons name="laptop" size={16} color="#fff" />
                    </View>
                    <View style={styles.deviceInfo}>
                      <Text style={styles.deviceName}>{device.hostname || 'Unknown'}</Text>
                      <Text style={styles.deviceIp}>{device.ipfour}</Text>
                      <Text style={styles.deviceCpe}>CPE: {device.matched_cpe}</Text>
                    </View>
                  </View>
                ))}
              </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  cveId: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1d2a33',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 12,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  scoreSection: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 8,
  },
  score: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1d2a33',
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
  description: {
    fontSize: 14,
    color: '#283a45',
    lineHeight: 20,
  },
  vectorString: {
    fontSize: 12,
    color: '#283a45',
    fontFamily: 'monospace',
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 8,
    borderRadius: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#283a45',
    marginBottom: 4,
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
  noDevicesText: {
    color: '#666',
    fontSize: 14,
    fontStyle: 'italic',
  },
  devicesList: {
    gap: 8,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    padding: 12,
    borderRadius: 8,
  },
  deviceIcon: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#2b3338',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1d2a33',
  },
  deviceIp: {
    fontSize: 12,
    color: '#283a45',
    marginTop: 2,
  },
  deviceCpe: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
});