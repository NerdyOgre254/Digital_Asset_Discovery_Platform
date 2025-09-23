import { View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';

export default function Map() {
  const navigation = useNavigation();

  return (
    <Screen className="bg-background flex-1 pb-16">
            <TopBar
              title="Map"
              onBack={() => navigation.goBack()}
              onNotifications={() => {}}
              onSettings={() => {}}
            />

      <View className="bg-surface rounded-lg p-lg mx-lg">
        <Text className="text-text text-title-medium font-bold mb-sm">Network Map</Text>
        <Text className="text-text text-body mb-md">
          This page will show a network map of layer 2 and 3 devices.
        </Text>

        <View className="items-center justify-center border-2 border-dashed border-text-dark rounded-md gap-sm h-55">
          <MaterialCommunityIcons name="map" size={42} color="#374151" />
          <Text className="text-text-dark font-bold">(Map visualisation)</Text>
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}

