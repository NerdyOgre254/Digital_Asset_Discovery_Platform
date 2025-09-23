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
import { colors, spacing, typography, commonStyles } from '../theme';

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
    <Screen style={commonStyles.container}>
      <TopBar
        title="Dashboard"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={commonStyles.cardFull}>
            <LighthouseLogo iconColor="red" />
            <Text style={[typography.title, { marginBottom: spacing.sm }]}>ScanHouse</Text>
            <Text style={typography.subtitle}>Network Security Dashboard</Text>
          </View>
    
          <View style={commonStyles.cardFull}>
            <Text style={typography.subtitle}>Getting Started:</Text>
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
              style={[commonStyles.buttonSecondary, loading && commonStyles.buttonDisabled, { marginTop: spacing.sm, minWidth: 150 }]}
              onPress={createApiUser}
              disabled={loading}
            >
              <Text style={typography.buttonText}>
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
        <View style={commonStyles.modalOverlay}>
          <View style={commonStyles.modalContent}>
            <Text style={[typography.subtitle, { fontSize: 20, marginBottom: spacing.sm }]}>API User Created!</Text>
            <Text style={[typography.body, { textAlign: 'center', marginBottom: spacing.md }]}>
              Save this password - you&apos;ll need it to configure the scanner:
            </Text>

            <View style={commonStyles.passwordContainer}>
              <Text style={[typography.body, typography.monospace, { color: colors.white, textAlign: 'center' }]}>{generatedPassword}</Text>
            </View>

            <View style={commonStyles.flexRowBetween}>
              <TouchableOpacity style={[commonStyles.buttonSuccess, { flex: 1, marginRight: spacing.sm }]} onPress={copyPassword}>
                <Text style={typography.buttonText}>Copy Password</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[commonStyles.buttonSecondary, { flex: 1 }]}
                onPress={() => setShowPasswordModal(false)}
              >
                <Text style={typography.buttonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
  },
  step: {
    alignSelf: 'stretch',
    color: colors.text,
    fontSize: 15,
    marginBottom: spacing.sm,
  },
});
