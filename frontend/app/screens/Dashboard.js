import { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Alert,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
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
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState('');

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

      setGeneratedPassword(data.password);
      setShowPasswordModal(true);
      setNickname('');
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  const copyPassword = async () => {
    await Clipboard.setStringAsync(generatedPassword);
    Alert.alert('Copied!', 'Password copied to clipboard');
  };

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Dashboard"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
      </KeyboardAvoidingView>
      <Taskbar />

      <Modal
        visible={showPasswordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>API User Created!</Text>
            <Text style={styles.modalSubtitle}>
              Save this password - you&apos;ll need it to configure the scanner:
            </Text>

            <View style={styles.passwordContainer}>
              <Text style={styles.passwordText}>{generatedPassword}</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.copyButton} onPress={copyPassword}>
                <Text style={styles.copyButtonText}>Copy Password</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#48585fff',
    borderRadius: 8,
    justifyContent: 'center',
    marginTop: 10,
    minWidth: 150,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonDisabled: {
    backgroundColor: '#999',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    maxWidth: 370,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: '100%',
  },
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  content: {
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  step: {
    alignSelf: 'stretch',
    color: '#333',
    fontSize: 15,
    marginBottom: 8,
  },
  subtitle: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  title: {
    color: '#333',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    margin: 20,
    maxWidth: 350,
    width: '90%',
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  modalTitle: {
    color: '#333',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalSubtitle: {
    color: '#333',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 15,
  },
  passwordContainer: {
    backgroundColor: '#48585fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#3b3636',
  },
  passwordText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'monospace',
    textAlign: 'center',
    letterSpacing: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  copyButton: {
    flex: 1,
    backgroundColor: '#4caf50',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  copyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeButton: {
    flex: 1,
    backgroundColor: '#48585fff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
