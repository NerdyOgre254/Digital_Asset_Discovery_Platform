import React from 'react';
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
    // 1) Try local stack
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
      return;
    }
    // 2) Try parent navigator (e.g., when inside a tab or nested stack)
    const parent = navigation?.getParent?.();
    if (parent?.canGoBack?.()) {
      parent.goBack();
      return;
    }
    // 3) Fallback route
    // If your Scans screen is inside a stack under a tab, you can also do:
    // navigation.navigate('RootStack', { screen: 'Scans' })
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
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: '#eb4d4b',
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    paddingLeft: 5,
  },
});
