import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Alert,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';

import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import InputField from '../components/InputField';
import LighthouseLogo from '../components/LighthouseLogo';
import Logout from '../components/Logout';
import TopBar from '../components/TopBar';

export default function DashboardPage() {
  const navigation = useNavigation();
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);

  const createApiUser = async () => {
    if (!nickname.trim()) {
      Alert.alert('Error', 'Please enter a nickname');
      return;
    }

    setLoading(true);

    try {
      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        Alert.alert('Error', 'Missing authentication or server configuration');
        setLoading(false);
        return;
      }

      const response = await fetch(`${baseUrl}/setup/createapiuser?nickname=${encodeURIComponent(nickname)}`, {
        method: 'POST',
        headers: { Cookie: `auth=${token}` },
      });

      const data = await response.json();

      if (!data.success) {
        Alert.alert('Error', data.error || 'Failed to create API user');
        setLoading(false);
        return;
      }

      await SecureStore.setItemAsync('apiPassword', data.password);

      Alert.alert(
        'API User Created',
        `Your password is: ${data.password}\n\nSave this password - you'll need it to configure the scanner.`
      );

      setNickname('');
    } catch (error) {
      console.error('Failed to create API user:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Dashboard"
        onBack={() => navigation.goBack()}
        onNotifications={() => console.log('Notifications tapped')}
        onSettings={() => console.log('Settings tapped')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.card}>
            <LighthouseLogo iconColor="red" />
            <Text style={styles.title}>ScanHouse</Text>
            <Text style={styles.subtitle}>Network Security Dashboard</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.subtitle}>Getting Started:</Text>
            <Text style={styles.step}>1. Create an API user below</Text>
            <Text style={styles.step}>2. Save the generated password</Text>
            <Text style={styles.step}>3. Configure the scanner with this password</Text>
            <Text style={styles.step}>4. Start scanning and view results in the Scans tab</Text>

            <InputField
              placeholder="Enter API user nickname"
              value={nickname}
              onChangeText={setNickname}
              editable={!loading}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={createApiUser}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Creating...' : 'Create API User'}
              </Text>
            </TouchableOpacity>
          </View>

          <Logout title="Logout" />
        </View>
      </ScrollView>

      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: '#48585fff',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  content: {
    alignItems: 'center',
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: '100%',
    maxWidth: 370,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#333',
  },
  step: {
    fontSize: 15,
    marginBottom: 8,
    color: '#333',
    alignSelf: 'stretch',
  },
  button: {
    backgroundColor: '#48585fff',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 10,
    minWidth: 150,
  },
  buttonDisabled: {
    backgroundColor: '#999',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
