import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';

function TopBar({ title = 'Dashboard', onBack, onNotifications, onSettings }) {
  return (
    <View style={styles.topBar}>
     
      <View style={styles.side}>
        <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      </View>

      
      <Text style={styles.topTitle}>{title}</Text>

      
      <View style={[styles.side, styles.rightIcons]}>
        <TouchableOpacity onPress={onNotifications} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="bell-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onSettings}
          style={{ marginLeft: 20 }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons name="cog-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function DashboardPage() {
  const navigation = useNavigation();

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Dashboard"
        onBack={() => navigation.goBack()}
        onNotifications={() => {
          
          console.log('Notifications tapped');
        }}
        onSettings={() => {
          
          console.log('Settings tapped');
        }}
      />

      <View style={styles.placeholder}>
        
        <Text style={{ color: '#fff' }}>Work in progress...</Text>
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
    paddingBottom: 0,
    backgroundColor: '#48585fff', 
  },

  
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 48,
  },
  side: {
    width: 100, 
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightIcons: {
    justifyContent: 'flex-end',
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },

  
  placeholder: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#7a8a92',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
});
