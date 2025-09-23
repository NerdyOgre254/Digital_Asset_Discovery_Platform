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
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';

const SEVERITY_COLORS = {
  LOW:      colors.success,
  MEDIUM:   colors.warning,
  HIGH:     colors.danger,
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
                  color={colors.darkBackground}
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
                      <MaterialCommunityIcons name="laptop" size={16} color={colors.white} />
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
  header: {
    ...commonStyles.flexRowBetween,
    marginBottom: spacing.lg,
  },
  cveId: {
    ...typography.title,
    color: colors.textDark,
    flex: 1,
  },
  badge: {
    paddingHorizontal: spacing.sm + spacing.xs,
    paddingVertical: spacing.xs + 2,
    borderRadius: spacing.xs + 2,
    marginLeft: spacing.sm + spacing.xs,
  },
  badgeText: {
    ...typography.caption,
    color: colors.white,
  },
  scoreSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.overlay,
    borderRadius: borderRadius.md,
  },
  score: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.textDark,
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
  description: {
    ...typography.bodySmall,
    color: colors.textLight,
    lineHeight: 20,
  },
  vectorString: {
    ...typography.caption,
    ...typography.monospace,
    color: colors.textLight,
    backgroundColor: colors.overlay,
    padding: spacing.sm,
    borderRadius: spacing.xs,
  },
  dateText: {
    ...typography.bodySmall,
    color: colors.textLight,
    marginBottom: spacing.xs,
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
  noDevicesText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  devicesList: {
    gap: spacing.sm,
  },
  deviceRow: {
    ...commonStyles.flexRowCenter,
    backgroundColor: colors.overlay,
    padding: spacing.sm + spacing.xs,
    borderRadius: borderRadius.md,
  },
  deviceIcon: {
    width: spacing.xl,
    height: spacing.xl,
    borderRadius: spacing.xs + 2,
    backgroundColor: colors.darkBackground,
    ...commonStyles.flexCenter,
    marginRight: spacing.sm + spacing.xs,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.textDark,
  },
  deviceIp: {
    ...typography.caption,
    color: colors.textLight,
    marginTop: 2,
  },
  deviceCpe: {
    ...typography.caption2,
    color: colors.textSecondary,
    marginTop: 2,
  },
});