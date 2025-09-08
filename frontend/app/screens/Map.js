import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import Taskbar from '../components/Taskbar';

function TopBar({ title = 'Map', onBack }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.side}>
        <BackButton label="< Back" fallbackRoute="Dashboard" onPress={onBack} />
      </View>
      <Text style={styles.topTitle}>{title}</Text>
      <View style={[styles.side, styles.right]} />
    </View>
  );
}

export default function Map() {
  const navigation = useNavigation();

  return (
    <Screen style={styles.container}>
      <TopBar title="Map" onBack={() => navigation.navigate('Dashboard')} />

      <View style={styles.card}>
        <Text style={styles.heading}>Network Map</Text>
        <Text style={styles.sub}>
          This page will show a network map of layer 2 and 3 devices.
        </Text>

        <View style={styles.placeholder}>
          <MaterialCommunityIcons name="map" size={42} color="#2b3338" />
          <Text style={styles.placeholderText}>(Map visualisation)</Text>
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 64,
    backgroundColor: '#48585fff',
  },

  
  topBar: { flexDirection: 'row', alignItems: 'center', minHeight: 48, marginBottom: 16 },
  side: { width: 100, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  topTitle: { flex: 1, textAlign: 'center', fontSize: 26, fontWeight: 'bold', color: '#fff' },

  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  heading: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  sub: { fontSize: 16, marginBottom: 16 },

  
  placeholder: {
    height: 220,
    borderWidth: 2,
    borderColor: '#2b3338',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  placeholderText: { color: '#2b3338', fontWeight: '700' },
});
