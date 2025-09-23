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
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';

const SEVERITY_COLORS = {
  LOW: colors.success,
  MEDIUM: colors.warning,
  HIGH: colors.danger,
  CRITICAL: colors.critical,
};

function SeverityBadge({ level }) {
  const bg = SEVERITY_COLORS[level] ?? colors.lightGrey;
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
      <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textSecondary} />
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
              <MaterialCommunityIcons name="laptop" size={32} color={colors.white} />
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
                  color={colors.darkBackground}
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
    ...commonStyles.container,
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
    ...typography.titleLarge,
    flex: 1,
    textAlign: 'center',
  },
  card: {
    ...commonStyles.card,
  },
  deviceHeader: {
    ...commonStyles.flexRowCenter,
    marginBottom: spacing.lg,
  },
  deviceIcon: {
    width: 64,
    height: 64,
    borderRadius: spacing.sm + spacing.xs + 4,
    backgroundColor: colors.darkBackground,
    ...commonStyles.flexCenter,
    marginRight: spacing.md,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    ...typography.titleSmall,
    color: colors.textDark,
    marginBottom: spacing.xs,
  },
  deviceIp: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: 2,
  },
  deviceOs: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    ...commonStyles.flexRowBetween,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.body,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  portsList: {
    ...typography.bodySmall,
    ...typography.monospace,
    color: colors.textLight,
    backgroundColor: colors.overlay,
    padding: spacing.sm,
    borderRadius: spacing.xs,
  },
  loadingWrap: {
    ...commonStyles.flexRowCenter,
    gap: spacing.sm,
    paddingVertical: spacing.sm + spacing.xs,
  },
  loadingText: {
    ...typography.bodySmall,
    color: colors.textLight,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.error,
    fontStyle: 'italic',
  },
  noCVEsText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  cveRow: {
    ...commonStyles.flexRowCenter,
    backgroundColor: colors.overlay,
    padding: spacing.sm + spacing.xs,
    borderRadius: borderRadius.md,
  },
  cveInfo: {
    flex: 1,
    marginRight: spacing.sm + spacing.xs,
  },
  cveId: {
    ...typography.bodySmall,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: spacing.xs,
  },
  cveDescription: {
    ...typography.caption,
    color: colors.textLight,
    marginBottom: spacing.xs,
  },
  cveScore: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: spacing.xs,
    marginRight: spacing.sm,
  },
  badgeText: {
    ...typography.caption2,
    color: colors.white,
    fontWeight: '700',
  },
  separator: {
    height: spacing.sm,
  },
});