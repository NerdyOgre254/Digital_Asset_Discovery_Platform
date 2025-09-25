import { useState } from 'react';
import { View, Alert, Platform, Modal } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import { Input } from '../@/components/ui/input';
import LighthouseLogo from '../components/LighthouseLogo';
import Logout from '../components/Logout';
import TopBar from '../components/TopBar';
import { Button } from '../@/components/ui/button';
import { Text as UIText } from '../@/components/ui/text';
import { createApiUser } from '../hooks/useApi';

export default function DashboardPage() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState('');

  const handleCreateApiUser = async () => {
    if (!nickname.trim()) {
      Alert.alert('Error', 'Please enter a nickname');
      return;
    }

    setLoading(true);

    try {
      const data = await createApiUser(nickname);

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
      Alert.alert(
        'Error',
        error.message || 'Something went wrong. Please try again.'
      );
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
      <KeyboardAwareScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingBottom:
            24 + Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4),
          paddingHorizontal: 16,
        }}
        keyboardShouldPersistTaps="handled"
        enableOnAndroid={true}
        enableAutomaticScroll={true}
        extraScrollHeight={20}
        resetScrollToCoords={{ x: 0, y: 0 }}
      >
        <View className="bg-surface rounded-lg p-lg mb-lg items-center">
          <LighthouseLogo iconColor="red" />
          <UIText className="text-title font-bold mb-sm">ScanHouse</UIText>
          <UIText className="text-subtitle font-medium">
            Network Security Dashboard
          </UIText>
        </View>

        <View className="items-center mb-lg">
          <Logout title="Logout" />
        </View>

        <View className="bg-surface rounded-lg p-lg mb-lg">
          <UIText className="text-subtitle font-medium mb-md">
            Getting Started:
          </UIText>
          <UIText className="text-body mb-sm">
            1. Create an API user below
          </UIText>
          <UIText className="text-body mb-sm">
            2. Save the generated password
          </UIText>
          <UIText className="text-body mb-sm">
            3. Configure the scanner with this password
          </UIText>
          <UIText className="text-body mb-sm">
            4. Start scanning and view results in the Scans tab
          </UIText>

          <Input
            placeholder="Enter API user nickname"
            value={nickname}
            onChangeText={setNickname}
            editable={!loading}
            className="mb-sm bg-white"
          />

          <Button
            onPress={handleCreateApiUser}
            disabled={loading}
            variant="secondary"
            size="lg"
            className="self-center min-w-37.5"
          >
            <UIText>{loading ? 'Creating...' : 'Create API User'}</UIText>
          </Button>
        </View>
      </KeyboardAwareScrollView>
      <Taskbar />

      <Modal
        visible={showPasswordModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View className="flex-1 bg-black/50 items-center justify-center px-lg">
          <View className="bg-surface rounded-lg p-lg w-full max-w-md">
            <UIText className="text-subtitle font-semibold text-xl mb-sm text-center">
              API User Created!
            </UIText>
            <UIText className="text-body text-center mb-md">
              Save this password - you&apos;ll need it to configure the scanner:
            </UIText>

            <View className="bg-text-dark rounded-md p-md mb-md">
              <UIText className="text-white text-body font-mono text-center">
                {generatedPassword}
              </UIText>
            </View>

            <View className="flex-row gap-sm">
              <Button
                className="flex-1 bg-status-success"
                onPress={copyPassword}
              >
                <UIText className="text-white font-bold">Copy Password</UIText>
              </Button>

              <Button
                className="flex-1"
                variant="outline"
                onPress={() => setShowPasswordModal(false)}
              >
                <UIText className="font-bold">Close</UIText>
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}
