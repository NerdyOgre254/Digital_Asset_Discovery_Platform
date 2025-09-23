import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import ShowDevice from '../components/ShowDevice';
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';


export default function Assets() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState(null);

  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setError('Missing authentication or server configuration');
        return;
      }

      const response = await fetch(`${baseUrl}/access/getdevices`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        setError(`Failed to load devices: ${response.status}`);
        return;
      }

      const devicesData = await response.json();
      setDevices(Array.isArray(devicesData) ? devicesData : []);
    } catch (err) {
      setError('Failed to load devices');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDevices();
    }, [loadDevices])
  );

  return (
    <Screen style={commonStyles.container}>
      <TopBar
        title="Devices"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <View style={[commonStyles.cardFull, { flex: 1, marginLeft: spacing.lg, marginRight: spacing.lg }]}>
        <View style={styles.cardHead}>
          <Text style={[typography.subtitle, { fontSize: 22 }]}>Discovered Devices</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={loadDevices}>
            <MaterialCommunityIcons name="refresh" size={20} color={colors.white} />
            <Text style={styles.actionText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorWrap}>
            <MaterialCommunityIcons name="alert-circle" size={28} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <FlatList
          data={devices}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ShowDevice {...item} />}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator size="large" color={colors.background} style={styles.spinner} />
            ) : (
              <Text style={styles.placeholder}>No devices found</Text>
            )
          }
          contentContainerStyle={styles.list}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </View>
      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  actionBtn: {
    alignItems: 'center',
    backgroundColor: colors.textDark,
    borderRadius: borderRadius.md,
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionText: {
    ...typography.buttonText,
    fontWeight: '700'
  },
  cardHead: {
    ...commonStyles.flexRowBetween,
    alignItems: 'center',
  },
  errorWrap: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
  },
  list: {
    flexGrow: 1,
    paddingBottom: spacing.xl * 2,
  },
  placeholder: {
    ...typography.body,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginVertical: spacing.lg,
    textAlign: 'center',
  },
  spinner: {
    marginVertical: spacing.lg,
  },
});
