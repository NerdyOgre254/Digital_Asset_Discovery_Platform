import { useState } from 'react';
import Screen from '../components/Screen';
import {
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  View,
  TextInput,
  Button,
  ActivityIndicator,
  Platform,
  Alert,
  Pressable,
} from 'react-native';
import Logo from '../components/Logo';
import LoginIcon from '../components/LoginIcon';
import { useForm, Controller } from 'react-hook-form';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import AppButton from '../components/AppButton';
import * as SecureStore from 'expo-secure-store';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function LoginPage() {
  
  const navigation = useNavigation();
  const { control, handleSubmit } = useForm({ defaultValues: { username: '', password: '' } });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async ({ username, password }) => {
    const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
    if (!BASE_URL) {
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const body = new URLSearchParams();
      body.append('username', username.trim());
      body.append('password', password);

      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.token) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      //Similar to browser cookies but encrypted by OS - if want to log out have to delete authToken from SecureStore
      await SecureStore.setItemAsync('authToken', data.token);

      Alert.alert('Success', 'Logged in successfully!', [
        { text: 'OK', onPress: () => navigation.replace('Dashboard') },
      ]);
    } catch (e) {
      const msg = e?.message || 'Login failed';
      console.error('Login failed:', msg);
      setErrorMsg(msg);
      Alert.alert('Login failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <BackButton label="< Back" fallbackRoute="Home" style={styles.backButton} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Logo />
          <LoginIcon title="Login" />

          <View style={styles.form}>
            <Text style={styles.text}>Enter your username:</Text>
            <Controller
              control={control}
              name="username"
              rules={{ required: 'Username is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Username"
                  autoCorrect={false}
                  autoCapitalize="none"
                  returnKeyType="next"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />

            <Text style={styles.text}>Enter your password:</Text>
            <Controller
              control={control}
              name="password"
              rules={{ required: 'Password is required' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={styles.inputPassword}
                    placeholder="Password"
                    secureTextEntry={!showPassword}
                    autoCorrect={false}
                    autoCapitalize="none"
                    returnKeyType="done"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    onSubmitEditing={handleSubmit(onSubmit)}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    <MaterialCommunityIcons
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={22}
                      color="gray"
                    />
                  </Pressable>
                </View>
              )}
            />

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            {submitting ? (
              <ActivityIndicator />
            ) : (
              <AppButton title="Login" onPress={handleSubmit(onSubmit)} />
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
    marginLeft: -10,
    marginTop: 15,
  },
  container: {
    alignItems: 'center',
    backgroundColor: '#f0d4d6ff',
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    width: '100%',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 8,
  },
  form: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    justifyContent: 'center',
    padding: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: 350,
  },
  input: {
    backgroundColor: 'white',
    borderRadius: 5,
    borderWidth: 1,
    height: 40,
    margin: 12,
    padding: 10,
    width: 300,
  },
  
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 5,
    borderWidth: 1,
    height: 40,
    margin: 12,
    width: 300,
  },
  inputPassword: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 10,
  },
  eyeIcon: {
    paddingHorizontal: 10,
  },
  link: {
    marginVertical: 20,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 40,
    paddingHorizontal: 20,
    minHeight: '100%',
  },
  text: {
    fontSize: 16,
    paddingLeft: 10,
  },
  warnText: {
    color: '#9b6b00',
    fontSize: 12,
    marginBottom: 8,
  },
});
