import { Pressable, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function BackButton({
  fallbackRoute = 'Home',
  style,
  textStyle,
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
    <Pressable onPress={handlePress} style={[styles.button, style]} hitSlop={10}>
      <MaterialCommunityIcons name="arrow-left-bold-circle" size={20} color="white" />
      <Text style={[styles.text, textStyle]}>Back</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#eb4d4b',
    borderRadius: 5,
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  text: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    paddingLeft: 5,
  },
});
