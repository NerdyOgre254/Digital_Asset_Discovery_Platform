import { View } from 'react-native';
import { Text as UIText } from '../@/components/ui/text';
import { Button } from '../@/components/ui/button';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BackButton from './BackButton';

export default function TopBar({
  title = 'Screen',
  onBack,
  onNotifications,
  onSettings,
}) {
  return (
    <View className="items-center flex-row mb-md min-h-12 ml-lg mr-sm">
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      <UIText className="text-title-large flex-1 text-center text-white">
        {title}
      </UIText>
      <View className="items-center flex-row justify-end w-25">
        <Button variant="ghost" size="icon" onPress={onNotifications}>
          <MaterialCommunityIcons name="bell-outline" size={28} color="white" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onPress={onSettings}
          className="ml-lg"
        >
          <MaterialCommunityIcons name="cog-outline" size={28} color="white" />
        </Button>
      </View>
    </View>
  );
}
