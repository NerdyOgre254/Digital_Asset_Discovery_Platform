import { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import ShowDevice from '../components/ShowDevice';
import TopBar from '../components/TopBar';
import { colors, spacing, typography, commonStyles } from '../theme';

export default function ShowScan() {
  const navigation = useNavigation();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadDevices = async () => {
    setLoading(true);
    setError(null);

    try {
      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setError('Missing authentication or server configuration');
        setLoading(false);
        return;
      }

      const response = await fetch(`${baseUrl}/access/getdevices`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        setError(`Failed to load devices: ${response.status}`);
        setLoading(false);
        return;
      }

      const devices = await response.json();
      setData(Array.isArray(devices) ? devices : []);
    } catch (error) {
      setError('Something went wrong while loading devices');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDevices();
  }, []);

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Scan Results"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Discovered Devices</Text>
            <TouchableOpacity
              onPress={loadDevices}
              disabled={loading}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name={loading ? 'loading' : 'refresh'}
                size={22}
                color={colors.text}
              />
            </TouchableOpacity>
          </View>

          {error && (
            <Text style={styles.error}>Error: {error}</Text>
          )}

          <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ShowDevice {...item} />}
            ListEmptyComponent={
              loading ? (
                <ActivityIndicator size="large" color="colors.background" style={styles.spinner} />
              ) : (
                <Text style={styles.placeholder}>No devices found</Text>
              )
            }
            contentContainerStyle={styles.list}
          />
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    ...commonStyles.cardFull,
    flex: 1,
  },
  container: {
    ...commonStyles.container,
  },
  content: {
    ...commonStyles.flexCenter,
    flex: 1,
  },
  error: {
    color: colors.error,
    ...typography.body,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  header: {
    ...commonStyles.flexRowBetween,
    marginBottom: spacing.md,
  },
  list: {
    flexGrow: 1,
  },
  placeholder: {
    color: colors.textSecondary,
    ...typography.body,
    fontStyle: 'italic',
    marginVertical: spacing.lg,
    textAlign: 'center',
  },
  spinner: {
    marginVertical: spacing.lg,
  },
  title: {
    ...typography.titleSmall,
    color: colors.text,
  },
});
