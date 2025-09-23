import { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Alert,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import InputField from '../components/InputField';
import LighthouseLogo from '../components/LighthouseLogo';
import Logout from '../components/Logout';
import TopBar from '../components/TopBar';
import AppButton from '../components/AppButton';

export default function DashboardPage() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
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
    } catch {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }

    setLoading(false);
  };

  const copyPassword = async () => {
    await Clipboard.setStringAsync(generatedPassword);
    Alert.alert('Copied!', 'Password copied to clipboard');
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Dashboard"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: 80 + Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4) + 24
      }}>
        <View className="items-center">
          <View className="bg-surface rounded-lg p-lg m-lg w-full items-center">
            <LighthouseLogo iconColor="red" />
            <Text className="text-text text-title font-bold mb-sm">ScanHouse</Text>
            <Text className="text-text text-subtitle font-medium">Network Security Dashboard</Text>
          </View>

          <Logout title="Logout" />

          <View className="bg-surface rounded-lg p-lg m-lg w-full items-center">
            <Text className="text-text text-subtitle font-medium mb-md self-start">Getting Started:</Text>
            <Text className="text-text text-body mb-sm self-stretch">1. Create an API user below</Text>
            <Text className="text-text text-body mb-sm self-stretch">2. Save the generated password</Text>
            <Text className="text-text text-body mb-sm self-stretch">3. Configure the scanner with this password</Text>
            <Text className="text-text text-body mb-sm self-stretch">4. Start scanning and view results in the Scans tab</Text>

            <InputField
              placeholder="Enter API user nickname"
              value={nickname}
              onChangeText={setNickname}
              editable={!loading}
            />

            <AppButton
              title={loading ? 'Creating...' : 'Create API User'}
              onPress={createApiUser}
              disabled={loading}
              variant="secondary"
              className="mt-sm min-w-37.5"
            />
          </View>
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
        <View className="flex-1 bg-black bg-opacity-50 items-center justify-center">
          <View className="bg-surface rounded-lg p-lg m-lg w-4/5 max-w-md items-center">
            <Text className="text-text text-subtitle font-semibold text-xl mb-sm">API User Created!</Text>
            <Text className="text-text text-body text-center mb-md">
              Save this password - you&apos;ll need it to configure the scanner:
            </Text>

            <View className="bg-text-dark rounded-md p-md mb-md w-full">
              <Text className="text-white text-body font-mono text-center">{generatedPassword}</Text>
            </View>

            <View className="flex-row justify-between w-full gap-sm">
              <TouchableOpacity className="bg-status-success border border-status-success rounded-sm px-md py-md flex-1 items-center justify-center" onPress={copyPassword}>
                <Text className="text-white text-button font-bold">Copy Password</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-background border border-background rounded-sm px-md py-md flex-1 items-center justify-center"
                onPress={() => setShowPasswordModal(false)}
              >
                <Text className="text-white text-button font-bold">Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

