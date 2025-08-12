import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import {useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';

export default function DashboardPage() {
  return (
    <Screen style={styles.container}>
        <BackButton label="< Back" fallbackRoute="Home" style={styles.backButton} />
      <Text style={[styles.title, { color: '#fff'}]}>Dashboard</Text>
      <View style={styles.placeholder}>
        {}
      </View>
      <Taskbar/>

      
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 1,
    padding: 20,
    backgroundColor: '#1b1b19ff',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  placeholder: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
