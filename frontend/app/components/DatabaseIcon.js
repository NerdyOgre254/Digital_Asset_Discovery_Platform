import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Platform, View } from 'react-native';
import { Text as UIText } from '../@/components/ui/text';

export default function DatabaseIcon({ title }) {
  return (
    <View className="flex-1 justify-center items-center my-xl">
      <MaterialCommunityIcons name="database-plus" size={120} color="#FAF9F6" />
      <UIText
        className="text-3xl text-white"
        style={{
          fontFamily: Platform.OS === 'android' ? 'Roboto' : 'Avenir',
        }}
      >
        {title}
      </UIText>
    </View>
  );
}
