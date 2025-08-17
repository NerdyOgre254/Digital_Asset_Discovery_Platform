import React, { useState } from 'react';
import Screen from '../components/Screen';
import {
  StyleSheet, Text, KeyboardAvoidingView, ScrollView, View,
  TextInput, Button, ActivityIndicator, Platform, Alert,
} from 'react-native';
import Logo from '../components/Logo';
import LoginIcon from '../components/LoginIcon';
import { useForm, Controller } from 'react-hook-form';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import AppButton from '../components/AppButton';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE; 

export default function LoginPage() {
  const navigation = useNavigation();
  const { control, handleSubmit } = useForm({ defaultValues: { username: '', password: '' } });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const onSubmit = async ({ username, password }) => {
    console.log('BASE_URL =', BASE_URL);

    if (!BASE_URL) {

      const m = 'BASE_URL is not set';
      setErrorMsg(m);
      Alert.alert('Login failed', m);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const body = new URLSearchParams();
      body.append('username', username.trim());
      body.append('password', password);

      
      let url = `${BASE_URL}/login`;
      let res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      let ct = res.headers.get('content-type') || '';
      let raw = await res.text();
      console.log('[TRY1]', url, 'status=', res.status, 'ct=', ct, 'raw=', raw.slice(0, 200));

      if (!ct.includes('application/json') || !res.ok) {
        url = `${BASE_URL}/auth/login`;
        res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body.toString(),
        });
        ct = res.headers.get('content-type') || '';
        raw = await res.text();
        console.log('[TRY2]', url, 'status=', res.status, 'ct=', ct, 'raw=', raw.slice(0, 200));
      }

      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(`Unexpected response (${res.status}): ${raw.slice(0, 120)}`);
      }

      if (!res.ok || !data?.success || !data?.token) {
        throw new Error(data?.error || `HTTP ${res.status}`);
      }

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
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <BackButton label="< Back" fallbackRoute="Home" style={styles.backButton} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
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
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  secureTextEntry
                  autoCorrect={false}
                  autoCapitalize="none"
                  returnKeyType="done"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  onSubmitEditing={handleSubmit(onSubmit)}
                />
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
  container: { backgroundColor: '#afd7ad', flex: 1, justifyContent: 'center', alignItems: 'center' },
  form: {
    backgroundColor: 'white',
    padding: 20,
    width: 350,
    borderRadius: 10,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: { height: 40, width: 300, margin: 12, padding: 10, borderWidth: 1, borderRadius: 5 },
  text: { paddingLeft: 10, fontSize: 16 },
  errorText: { fontSize: 12, color: 'red', marginTop: 8 },
  warnText: { fontSize: 12, color: '#9b6b00', marginBottom: 8 },
  link: { marginVertical: 20 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 20 },
  backButton: { alignSelf: 'flex-start', margin: 12 },
});
