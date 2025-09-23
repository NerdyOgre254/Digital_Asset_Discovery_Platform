import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import ShowDevice from '../components/ShowDevice';


export default function Assets() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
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
    } catch {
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
    <Screen className="bg-background flex-1">
      <TopBar
        title="Devices"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <View className="bg-surface rounded-lg mx-lg flex-1 p-lg">
        <View className="flex-row justify-between items-center">
          <Text className="text-text text-title font-semibold text-xl">Discovered Devices</Text>
          <TouchableOpacity className="bg-text-dark rounded-md px-md py-sm flex-row items-center gap-xs mb-xs" onPress={loadDevices}>
            <MaterialCommunityIcons name="refresh" size={20} color="white" />
            <Text className="text-white text-button font-bold">Refresh</Text>
          </TouchableOpacity>
        </View>

        {error && (
          <View className="items-center gap-xs py-lg">
            <MaterialCommunityIcons name="alert-circle" size={28} color="#ef4444" />
            <Text className="text-status-error text-sm text-center">{error}</Text>
          </View>
        )}

        <FlatList
          data={devices}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ShowDevice {...item} />}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator size="large" color="#f9fafb" className="my-lg" />
            ) : (
              <Text className="text-text-secondary text-body italic my-lg text-center">No devices found</Text>
            )
          }
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 80 + Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4) + 24
          }}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </View>
      <Taskbar />
    </Screen>
  );
}

