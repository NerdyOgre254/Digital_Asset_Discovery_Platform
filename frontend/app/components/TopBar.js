import { View, TouchableOpacity, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BackButton from './BackButton';

export default function TopBar({ title = 'Screen', onBack, onNotifications, onSettings }) {
  return (
    <View className="items-center flex-row mb-md min-h-12 ml-lg mr-sm">
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      <Text className="text-title-large flex-1 text-center text-white">{title}</Text>
      <View className="items-center flex-row justify-end w-25">
        <TouchableOpacity onPress={onNotifications} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="bell-outline" size={28} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSettings} className="ml-lg" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="cog-outline" size={28} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
