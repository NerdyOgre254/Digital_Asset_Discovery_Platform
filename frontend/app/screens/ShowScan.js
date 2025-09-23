import { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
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
    } catch {
      setError('Something went wrong while loading devices');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDevices();
  }, []);

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Scan Results"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <View className="items-center justify-center flex-1">
        <View className="bg-surface rounded-lg p-lg m-lg w-full items-center flex-1">
          <View className="flex-row justify-between items-center mb-md w-full">
            <Text className="text-text text-title-small font-bold">Discovered Devices</Text>
            <TouchableOpacity
              onPress={loadDevices}
              disabled={loading}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name={loading ? 'loading' : 'refresh'}
                size={22}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>

          {error && (
            <Text className="text-status-error text-body mb-md text-center">Error: {error}</Text>
          )}

          <FlatList
            data={data}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ShowDevice {...item} />}
            ListEmptyComponent={
              loading ? (
                <ActivityIndicator size="large" color="#f9fafb" className="my-lg" />
              ) : (
                <Text className="text-text-secondary text-body italic my-lg text-center">No devices found</Text>
              )
            }
            contentContainerStyle={{ flexGrow: 1 }}
          />
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}

