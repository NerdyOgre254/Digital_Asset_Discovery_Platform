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
    <Screen style={styles.container}>
      <TopBar
        title="Devices"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.heading}>Discovered Devices</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={loadDevices}>
            <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
            <Text style={styles.actionText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {error && (
          <View style={styles.errorWrap}>
            <MaterialCommunityIcons name="alert-circle" size={28} color="#d32f2f" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <FlatList
          data={devices}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ShowDevice {...item} />}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator size="large" color="#48585fff" style={styles.spinner} />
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
    backgroundColor: '#2b3338',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 6,
    marginBottom: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700'
  },
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    flex: 1,
    marginLeft: 20,
    marginRight: 20,
    padding: 16,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  cardHead: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingBottom: 64,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  errorWrap: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 18,
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
    textAlign: 'center',
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold'
  },
  list: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  placeholder: {
    color: '#666',
    fontSize: 16,
    fontStyle: 'italic',
    marginVertical: 20,
    textAlign: 'center',
  },
  spinner: {
    marginVertical: 20,
  },
});
