import { View, TouchableOpacity, Alert, Text, StyleSheet, Keyboard, Platform, KeyboardAvoidingView, ScrollView} from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import LighthouseLogo from '../components/LighthouseLogo';
import Logout from '../components/Logout';
import { useState } from 'react';
import * as SecureStore from "expo-secure-store";

const nicknameSet = async (nickname) => {
     const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
     const token = await SecureStore.getItemAsync('authToken');

      try {  
        const body = new URLSearchParams();
        body.append('nickname', nickname);

        const res = await fetch(`${BASE_URL}/setup/createapiuser?nickname=${nickname}`, {
          method: 'POST',
          headers: { 'Cookie': `auth=${token}` },
        });

        const data = await res.json();
  
        if (!data.success) {
          throw new Error(data.error || 'Login failed');
        }
  
        await SecureStore.setItemAsync('apiPassword', data.password);
        const apiPassword = await SecureStore.getItemAsync('apiPassword');

        Alert.alert('Nickname Set', `Your password is ${apiPassword}`, [
          { text: 'OK' },
        ]);
  
      } catch (e) {
        const msg = e?.message || 'Set api user failed';
        console.error('Set api user failed:', msg);
        setErrorMsg(msg);
        Alert.alert('Set api user failed', msg);
      } finally {
        setSubmitting(false);
      }
    };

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
  const [nickname, setNickname] = useState('');

  const handlePress = (nickname) => {
    const newNickname = nickname;
    nicknameSet(newNickname);
    setNickname('');
    Keyboard.dismiss();
  };

  return (
    <Screen style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.base}>
        <View style={styles.form} paddingTop={-10} >
          <LighthouseLogo iconColor="red" paddingTop={-10}/>
          <Text style={styles.heading}>ScanHouse</Text>
          <Text style={styles.subheading}>Welcome</Text>
        </View>
        <View style={styles.form} marginBottom={10}>
          <Text style={styles.subheading}>How To Get Scanning:</Text>
          <Text style={styles.text}>1. Set a nickname for the API user.</Text>
          <Text style={styles.text}>2. Copy the password, displayed in the alert.</Text>
          <Text style={styles.text}>3. Enter the password into the APIKey field in the settings.toml file, within the scanner folder.</Text>
          <Text style={styles.text}>4. Begin scanner in the command window.</Text>
          <Text style={styles.text}>5. View results in the 'Scans' tab.</Text>
          <InputField
            placeholder="Nickname"
            value={nickname}
            onChangeText={setNickname}
          />
          <TouchableOpacity style={styles.button} onPress={() => handlePress(nickname)}>
            <Text style={styles.buttonText}>Set</Text>
          </TouchableOpacity>
        </View>
        <View>
        <Logout title="Logout"/>
        </View>
      </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#48585fff',
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#48585fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    marginVertical: 10, 
    width: 100,
    display: 'block',
  },
  buttonText: {
    color: 'white',
    fontSize: 18, 
    fontWeight: 'bold'
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 0,
    backgroundColor: '#48585fff', 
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
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: -10,
  },
  text: {
    fontSize: 15,
    marginBottom: 10,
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
   subheading: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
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

      scrollContent: { 
        alignItems: 'center', 
        flexGrow: 1, 
        justifyContent: 'center', 
        paddingBottom: 20 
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
