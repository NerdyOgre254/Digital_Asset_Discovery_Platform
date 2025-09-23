import { Pressable, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function BackButton({
  fallbackRoute = 'Home',
  className = '',
  onPress,
}) {
  const navigation = useNavigation();

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }

    if (navigation?.canGoBack?.()) {
      navigation.goBack();
      return;
    }

    const parent = navigation?.getParent?.();
    if (parent?.canGoBack?.()) {
      parent.goBack();
      return;
    }

    navigation.navigate(fallbackRoute);
  };

  return (
    <Pressable
      onPress={handlePress}
      className={`items-center bg-primary rounded-sm flex-row px-sm py-xs ${className}`}
      hitSlop={10}
    >
      <MaterialCommunityIcons name="arrow-left-bold-circle" size={20} color="white" />
      <Text className="text-white text-button font-medium pl-xs">Back</Text>
    </Pressable>
  );
}
