import React, { useState, useEffect } from 'react';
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
      console.error('Failed to load devices:', error);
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
        onNotifications={() => console.log('Notifications tapped')}
        onSettings={() => console.log('Settings tapped')}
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
                color="#333"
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
                <ActivityIndicator size="large" color="#48585fff" style={styles.spinner} />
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
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  content: {
    flex: 1,
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    flex: 1,
    padding: 20,
    marginBottom: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: '100%',
    maxWidth: 370,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  list: {
    flexGrow: 1,
  },
  spinner: {
    marginVertical: 20,
  },
  error: {
    color: '#d32f2f',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  placeholder: {
    color: '#666',
    fontSize: 16,
    textAlign: 'center',
    fontStyle: 'italic',
    marginVertical: 20,
  },
});
