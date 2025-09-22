import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';

export default function Map() {
  const navigation = useNavigation();

  return (
    <Screen style={styles.container}>
            <TopBar
              title="Map"
              onBack={() => navigation.goBack()}
              onNotifications={() => {}}
              onSettings={() => {}}
            />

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
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    marginLeft: 20,
    marginRight: 20, 
    padding: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingBottom: 64,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  heading: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    marginBottom: 10 
  },
  placeholder: {
    alignItems: 'center',
    borderColor: '#2b3338',
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 2,
    gap: 8,
    height: 220,
    justifyContent: 'center',
  },
  placeholderText: { 
    color: '#2b3338', 
    fontWeight: '700' 
  },
  sub: { 
    fontSize: 16, 
    marginBottom: 16 
  },
});
