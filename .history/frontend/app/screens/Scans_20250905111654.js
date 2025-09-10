import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import ScanButton from '../components/ScanButton';
import PreviousScan from '../components/PreviousScan';

function TopBar({ title = 'Scans', onBack, onNotifications, onSettings }) {
  return (
    <View style={styles.topBar}>
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack}/>
      <Text style={styles.topTitle}>{title}</Text>
      <View style={[styles.side, styles.rightIcons]}>
        <TouchableOpacity onPress={onNotifications} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="bell-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSettings} style={{ marginLeft: 20 }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="cog-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ScansPage() {
  const navigation = useNavigation();

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Scans"
        onBack={() => navigation.goBack()}
        onNotifications={() => {
          console.log('Notifications tapped');
        }}
        onSettings={() => {
          console.log('Settings tapped');
        }}
      />

      <View style={styles.base}>
        <View style={styles.form}>
            <Text style={styles.subheading}>Enter your IP address or IP address range</Text>
            <InputField>Enter the first IP address</InputField>
            <InputField>Enter the last IP address</InputField>
            <ScanButton title="Scan" onPress={() => console.log()}></ScanButton>
        </View>
        <View style={styles.form}>
            <Text style={styles.heading}>Previous Scans</Text>
            <PreviousScan title={'Scan 1'} />
            <PreviousScan title={'Scan 2'} />
            <PreviousScan title={'Scan 3'} />
            <PreviousScan title={'Scan 4'} />
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#48585fff', 
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  form: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    justifyContent: 'center',
    padding: 20,
    marginBottom: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: 370,
  },
  heading: {
    fontSize: '20',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  rightIcons: {
      justifyContent: 'flex-end',
    },
  side: {
      alignItems: 'center',
      flexDirection: 'row',
      width: 100, 
    },
  subheading: {
      fontSize: '16',
      fontWeight: 'bold',
      marginBottom: 10,
    },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
    minHeight: 48,
  },
  topTitle: {
    color: '#fff',
    flex: 1,
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
