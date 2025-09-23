import { useState } from 'react';
import {
  Text,
  ScrollView,
  View,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Button,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Screen from '../components/Screen';
import Logo from '../components/Logo';
import LoginIcon from '../components/LoginIcon';
import BackButton from '../components/BackButton';
import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import Card from '../components/Card';

export default function LoginPage() {
  const navigation = useNavigation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    const baseUrl = await SecureStore.getItemAsync("app.baseUrl");
    if (!baseUrl) {
      Alert.alert('Error', 'Server URL not configured');
      return;
    }

    if (!username.trim() || !password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const body = new URLSearchParams();
      body.append('username', username.trim());
      body.append('password', password);

      const response = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        throw new Error(data.error || 'Login failed');
      }

      await SecureStore.setItemAsync('authToken', data.token);

      Alert.alert('Success', 'Logged in successfully!', [
        { text: 'OK', onPress: () => navigation.replace('Dashboard') },
      ]);
    } catch (error) {
      const message = error.message || 'Login failed';
      setErrorMsg(message);
      Alert.alert('Login failed', message);
    }

    setSubmitting(false);
  };

  return (
    <Screen className="items-center bg-background-light">
      <BackButton label="< Back" fallbackRoute="Home" className="self-start ml-lg mt-3" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', flex: 1, paddingBottom: 40, paddingHorizontal: 24, minHeight: '100%' }}>
          <Logo />
          <LoginIcon title="Login" />

          <Card className="w-87.5 justify-center">
            <Text className="text-text text-body pl-2.5 mb-2">Enter your username:</Text>
            <InputField
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              className="w-full"
            />

            <Text className="text-text text-body pl-2.5 mb-2 mt-4">Enter your password:</Text>
            <View className="flex-row items-center bg-white rounded-sm border h-12 w-full">
              <InputField
                placeholder="Password"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                onSubmitEditing={handleLogin}
                className="flex-1 h-full border-0 bg-transparent m-0 p-0 pl-sm"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="px-sm"
              >
                <MaterialCommunityIcons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={22}
                  color="#666"
                />
              </TouchableOpacity>
            </View>

            {errorMsg && <Text className="text-status-error text-caption font-bold tracking-caption mt-sm">{errorMsg}</Text>}

            {submitting ? (
              <ActivityIndicator />
            ) : (
              <AppButton title="Login" onPress={handleLogin} size="large" />
            )}
          </Card>

          <View className="my-lg">
            <Button title="Forgot Password?" onPress={() => navigation.navigate('ForgotPass')} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

