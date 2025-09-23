import { useState } from 'react';
import {
  StyleSheet,
  Text,
  ScrollView,
  View,
  TextInput,
  Button,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import Screen from '../components/Screen';
import Logo from '../components/Logo';
import LoginIcon from '../components/LoginIcon';
import BackButton from '../components/BackButton';
import AppButton from '../components/AppButton';
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';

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
    <Screen style={styles.container}>
      <BackButton label="< Back" fallbackRoute="Home" style={styles.backButton} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Logo />
        <LoginIcon title="Login" />

        <View style={styles.form}>
          <Text style={styles.text}>Enter your username:</Text>
          <TextInput
            style={styles.input}
            placeholder="Username"
            autoCorrect={false}
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
          />

          <Text style={styles.text}>Enter your password:</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.inputPassword}
              placeholder="Password"
              secureTextEntry={!showPassword}
              autoCorrect={false}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeIcon}
            >
              <MaterialCommunityIcons
                name={showPassword ? 'eye-off' : 'eye'}
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

          {submitting ? (
            <ActivityIndicator />
          ) : (
            <AppButton title="Login" onPress={handleLogin} />
          )}
        </View>

        <View style={styles.link}>
          <Button title="Forgot Password?" onPress={() => navigation.navigate('ForgotPass')} />
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    marginLeft: spacing.lg,
    marginTop: spacing.md - 1,
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.backgroundLight,
    flex: 1,
  },
  errorText: {
    color: colors.error,
    ...typography.caption,
    marginTop: spacing.sm,
  },
  eyeIcon: {
    paddingHorizontal: spacing.sm + 2,
  },
  form: {
    ...commonStyles.card,
    width: 350,
    justifyContent: 'center',
  },
  input: {
    ...commonStyles.input,
    height: 40,
    margin: spacing.sm + spacing.xs,
    width: 300,
  },
  inputPassword: {
    flex: 1,
    height: '100%',
    paddingHorizontal: spacing.sm + 2,
  },
  link: {
    marginVertical: spacing.lg,
  },
  passwordContainer: {
    ...commonStyles.flexRowCenter,
    backgroundColor: colors.white,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    height: 40,
    margin: spacing.sm + spacing.xs,
    width: 300,
  },
  scrollContent: {
    ...commonStyles.flexCenterFull,
    paddingBottom: 40,
    paddingHorizontal: spacing.lg,
    minHeight: '100%',
  },
  text: {
    ...typography.body,
    paddingLeft: spacing.sm + 2,
  },
});
