import {
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Text as UIText } from '../@/components/ui/text';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import ShowDevice from '../components/ShowDevice';
import TopBar from '../components/TopBar';
import { useDevices } from '../hooks/useApi';

export default function ShowScan() {
  const navigation = useNavigation();
  const { data: devices, error, isLoading, mutate } = useDevices();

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
            <UIText className="text-text text-title-small font-bold">
              Discovered Devices
            </UIText>
            <TouchableOpacity
              onPress={() => mutate()}
              disabled={isLoading}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name={isLoading ? 'loading' : 'refresh'}
                size={22}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>

          {error && (
            <UIText className="text-status-error text-body mb-md text-center">
              Error: {error.message}
            </UIText>
          )}

          <FlatList
            data={Array.isArray(devices) ? devices : []}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ShowDevice {...item} />}
            ListEmptyComponent={
              isLoading ? (
                <ActivityIndicator
                  size="large"
                  color="#f9fafb"
                  className="my-lg"
                />
              ) : (
                <UIText className="text-text-secondary text-body italic my-lg text-center">
                  No devices found
                </UIText>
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
