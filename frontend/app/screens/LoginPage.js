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
  Button as RNButton,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { login } from '../hooks/useApi';

import Screen from '../components/Screen';
import Logo from '../components/Logo';
import LoginIcon from '../components/LoginIcon';
import BackButton from '../components/BackButton';
import { Button } from '../components/ui/button';
import { Text as UIText } from '../components/ui/text';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';

export default function LoginPage() {
  const navigation = useNavigation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      await login(username, password);
      Toast.show({
        type: 'success',
        text1: 'Login Successful',
        text2: 'Welcome back!',
        visibilityTime: 2000,
      });
      setTimeout(() => {
        navigation.replace('Dashboard');
      }, 500);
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
            <CardContent>
            <Text className="text-text text-body pl-2.5 mb-2">Enter your username:</Text>
            <Input
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              className="w-full"
            />

            <Text className="text-text text-body pl-2.5 mb-2 mt-4">Enter your password:</Text>
            <View className="flex-row items-center bg-white rounded-sm border h-12 w-full">
              <Input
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
              <Button onPress={handleLogin} size="lg">
                <UIText>Login</UIText>
              </Button>
            )}
            </CardContent>
          </Card>

          <View className="my-lg">
            <RNButton title="Forgot Password?" onPress={() => navigation.navigate('ForgotPass')} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

