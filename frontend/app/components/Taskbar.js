// components/TaskBar.js
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const BAR_HEIGHT = 64;
const ACTIVE = '#4F9CFF';
const INACTIVE = '#E6EEF2';

const TABS = [
  { key: 'Dashboard', label: 'Dashboard', icon: 'home' },
  { key: 'Assets',    label: 'Assets',    icon: 'cube-scan' },
  { key: 'Risks',     label: 'Risks',     icon: 'alert-outline' },
  { key: 'Scans',     label: 'Scans',     icon: 'radar' },         
  { key: 'Network',   label: 'Map',       icon: 'map' }, 
];

export default function TaskBar({ active }) {
  const navigation = useNavigation();
  const route = useRoute();

 
  const current = active || route?.name;

  function onPress(tabKey) {
    if (tabKey === 'Dashboard') {
      navigation.navigate('Dashboard');    
    } 
    else {
      console.log(`${tabKey} tapped`);
      navigation.navigate('Scans');
    }
  }

  return (
    <View style={styles.container}>
      {TABS.map(t => {
        const isActive = current === t.key;
        return (
          <TouchableOpacity
            key={t.key}
            style={styles.button}
            onPress={() => onPress(t.key)}
            activeOpacity={0.85}
          >
            <Icon
              name={t.icon}
              size={24}
              color={isActive ? ACTIVE : INACTIVE}
              style={isActive ? styles.glow : styles.icon}
            />
            <Text style={[styles.buttonText, { color: isActive ? ACTIVE : INACTIVE }]}>
              {t.label}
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
    left: 0, right: 0, bottom: 0,
    height: BAR_HEIGHT,
    flexDirection: 'row',
    backgroundColor: '#222',
    borderTopWidth: 1,
    borderTopColor: '#444',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: Platform.OS === 'ios' ? 8 : 4,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  icon: { marginBottom: 2 },
  buttonText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },
  
  glow: {
    marginBottom: 2,
    textShadowColor: 'rgba(79,156,255,0.8)',
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
  },
});
