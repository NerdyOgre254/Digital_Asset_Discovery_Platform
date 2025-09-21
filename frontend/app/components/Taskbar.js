import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const tabs = [
  { name: 'Dashboard', label: 'Dashboard', icon: 'home' },
  { name: 'Assets', label: 'Assets', icon: 'cube-scan' },
  { name: 'Risks', label: 'Risks', icon: 'alert-outline' },
  { name: 'Scans', label: 'Scans', icon: 'radar' },
  { name: 'Map', label: 'Map', icon: 'map' },
];

export default function TaskBar({ active }) {
  const navigation = useNavigation();
  const route = useRoute();

  const currentTab = active || route?.name;

  const navigateToTab = (tabName) => {
    if (tabName !== currentTab) {
      navigation.navigate(tabName);
    }
  };

  return (
    <View style={styles.container}>
      {tabs.map(tab => {
        const isActive = currentTab === tab.name;
        const color = isActive ? '#4F9CFF' : '#E6EEF2';

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.button}
            onPress={() => navigateToTab(tab.name)}
          >
            <Icon
              name={tab.icon}
              size={24}
              color={color}
              style={isActive ? styles.activeIcon : styles.icon}
            />
            <Text style={[styles.buttonText, { color }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 80,
    flexDirection: 'row',
    backgroundColor: '#222',
    borderTopWidth: 1,
    borderTopColor: '#444',
    alignItems: 'center',
    justifyContent: 'space-around',
    padding: 5,
    paddingBottom: Platform.OS === 'ios' ? 8 : 4,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  icon: {
    marginBottom: 2,
  },
  activeIcon: {
    marginBottom: 2,
    textShadowColor: 'rgba(79,156,255,0.8)',
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
