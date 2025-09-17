import { View, TouchableOpacity, Platform, Text, StyleSheet, KeyboardAvoidingView } from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import InputField from '../components/InputField';
import LighthouseLogo from '../components/LighthouseLogo';
import Logout from '../components/Logout';
import { useState } from 'react';

const nicknameSet = async (nickname) => {
  console.log("nicknameSet called with:", nickname);
     const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
     console.log("BASE_URL:", BASE_URL);

     const token = await SecureStore.getItemAsync('authToken');
      console.log("1");
      try {  
        const res = await fetch(`${BASE_URL}/setup/createapiuser`, {
          method: 'POST',
          headers: { 'Cookie': `auth=${token}` },
          body: nickname.toString(),
        });
      console.log("2");
        const data = await res.json();
  
        if (!data.success || !data.password) {
          throw new Error(data.error || 'Login failed');
        }
  
        //Similar to browser cookies but encrypted by OS - if want to log out have to delete authToken from SecureStore
        await SecureStore.setItemAsync('apiPassword', data.password);
      console.log("3");
        Alert.alert('Nickname Set', 'Your unique password has been stored!', [
          { text: 'OK', onPress: () => navigation.replace('Dashboard') },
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

      <View style={styles.base}>
        <View style={styles.form}>
          <LighthouseLogo iconColor="red"/>
          <Text style={styles.heading}>ScanHouse</Text>
          <Text style={styles.text}>Welcome {nickname}</Text>
        </View>
        <View style={styles.form} marginBottom={60}>
          <Text style={styles.subheading}>Before you scan - set your nickname.</Text>
          <InputField
            placeholder="Nickname"
            value={nickname}
            onChangeText={setNickname}
          />
          <TouchableOpacity style={styles.button} onPress={() => nicknameSet(nickname)}>
            <Text>Set</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.form}>
        <Logout title="Logout"/>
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
  button: {
    backgroundColor: '#eb4d4b',
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#eb4d4b',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
    marginVertical: 10, 
    width: 80,
    display: 'block'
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
    marginBottom: 20,
  },
  text: {
    fontSize: 18,
    marginBottom: 15,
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
   subheading: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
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
