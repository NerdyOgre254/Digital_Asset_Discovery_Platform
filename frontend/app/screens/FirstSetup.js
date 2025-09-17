import React, { useEffect, useState } from "react";
import Screen from "../components/Screen";
import {
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  View,
  TextInput,
  ActivityIndicator,
  Platform,
  Alert,
  Button,
  TouchableOpacity,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { useNavigation } from "@react-navigation/native";
import BackButton from "../components/BackButton";
import AppButton from "../components/AppButton";
import ServerUrl from "../components/ServerUrl";
import * as SecureStore from "expo-secure-store";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DatabaseIcon from "../components/DatabaseIcon";

export default function FirstSetupScreen() {
  const navigation = useNavigation();
  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    defaultValues: { username: "", password: "", confirmPassword: "" },
  });

  const [errorMsg, setErrorMsg] = useState(null);
  const [token, setToken] = useState(null);
  const [health, setHealth] = useState("unknown");
  const [checking, setChecking] = useState(false);

  const checkBackend = async () => {
    const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
    if (!BASE_URL) return setHealth("fail");
    const url = BASE_URL + "/setup/doesexist";
    try {
      setChecking(true);

      console.log("[First_Setup] Health check GET: " + url);
      const r = await fetch(url);
      const t = await r.text();
      console.log("[First_Setup] Health →", r.status, t);

      if (r.status < 500) {
        setHealth("ok");
        setChecking(false);
        return;
      }

      setHealth("fail");
    } catch (e) {
      console.log("[First_Setup] Health error", e);
      setHealth("fail");
    } finally {
      setChecking(false);
    }
  };

  const createDB = async (username, password) => {
    const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
    const url = BASE_URL + `/setup/createdb`;
    const headers = {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "text/plain, application/json",
    };
    if (token) headers.Cookie = `auth=${token}`;

    const body =
      `username=${encodeURIComponent(username.trim())}` +
      `&password=${encodeURIComponent(password)}`;

    console.log("[First_Setup] POST", url, { hasToken: !!token, headers });
    const res = await fetch(url, { method: "POST", headers, body });
    const text = await res.text();
    console.log("[First_Setup] →", res.status, text);
    return { ok: res.ok, status: res.status, text };
  };

  const getToken = async ({ username, password }) => {
    const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
    
    try {
      const body = new URLSearchParams();
      body.append('username', username);
      body.append('password', password);

      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      const data = await res.json();

      if (!data.success || !data.token) {
        throw new Error(data.error || 'Login failed');
      }

      //Similar to browser cookies but encrypted by OS - if want to log out have to delete authToken from SecureStore
      await SecureStore.setItemAsync('authToken', data.token);

      Alert.alert('Success', 'Authentication token retrieved!', [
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


  const onSubmit = async ({ username, password, confirmPassword }) => {
    const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
    setErrorMsg(null);

    if (!BASE_URL) {
      Alert.alert(
        "Config error",
        "Set EXPO_PUBLIC_API_BASE to your LAN IP and restart Expo.",
      );
      return;
    }
    if (!username?.trim() || !password) {
      Alert.alert("Error", "Username and password are required");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      const { ok, status, text } = await createDB(username, password);
      if (!ok) throw new Error(text || `HTTP ${status}`);

      Alert.alert("Success", "User created successfully!", [
        { text: "OK", onPress: () => getToken({ username, password }) },
      ]);
      reset();
    } catch (e) {
      const msg = e?.message || "Registration failed";
      setErrorMsg(msg);
      Alert.alert("Registration failed", msg);
    }
  };

  return (
    <Screen style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <BackButton fallbackRoute="Home" style={styles.back} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <DatabaseIcon title="Create Database" />
          <View style={styles.backendForm}>
            <ServerUrl />
            {/* Tiny backend status row */}
            <View style={styles.healthRow}>
              <TouchableOpacity onPress={checkBackend} disabled={checking}>
                <Text style={styles.linkText}>{checking ? "Checking server…" : "Check backend status"}</Text>
              </TouchableOpacity>
              <View
                style={[
                  styles.dot,
                  health === "ok"
                    ? styles.dotOk
                    : health === "fail"
                      ? styles.dotFail
                      : styles.dotUnknown,
                ]}
              />
            </View>
          </View>

          <View style={styles.form}>
            <Text style={styles.text}>Username</Text>
            <Controller
              control={control}
              name="username"
              rules={{ required: "Username is required" }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Username"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="next"
                  backgroundColor="white"
                />
              )}
            />
            {errors.username ? (
              <Text style={styles.errorText}>
                {String(errors.username.message)}
              </Text>
            ) : null}

            <Text style={styles.text}>Password</Text>
            <Controller
              control={control}
              name="password"
              rules={{
                required: "Password is required",
                minLength: { value: 6, message: "Min 6 characters" },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  secureTextEntry
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="next"
                  backgroundColor="white"
                />
              )}
            />
            {errors.password ? (
              <Text style={styles.errorText}>
                {String(errors.password.message)}
              </Text>
            ) : null}

            <Text style={styles.text}>Confirm Password</Text>
            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: "Confirm your password",
                validate: (v) =>
                  v === getValues("password") || "Passwords do not match",
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Confirm password"
                  secureTextEntry
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit(onSubmit)}
                  backgroundColor="white"
                />
              )}
            />
            {errors.confirmPassword ? (
              <Text style={styles.errorText}>
                {String(errors.confirmPassword.message)}
              </Text>
            ) : null}

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            {isSubmitting ? (
              <ActivityIndicator />
            ) : (
              <AppButton title="Create DB" onPress={handleSubmit(onSubmit)} />
            )}
          </View>

          <View style={styles.link}>
            <Button
              title="Go to Login"
              onPress={() => navigation.replace("Login")}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: "flex-start",
    marginLeft: 10,
    marginTop: 15
  },
  backendForm: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    justifyContent: 'center',
    marginTop: 5,
    marginBottom: 40,
    padding: 15,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  container: {
    alignItems: 'center',
    backgroundColor: '#f0d4d6ff',
    flex: 1,
    justifyContent: 'space-between',
  },
  dot: {
    borderRadius: 5,
    height: 10,
    marginRight: 6,
    marginTop: 10,
    width: 10,
  },
  dotFail: {
    backgroundColor: "#e74c3c"
  },
  dotOk: {
    backgroundColor: "#2ecc71"
  },
  dotUnknown: {
    backgroundColor: "#bdc3c7"
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4
  },
  form: {
    alignItems: 'center',
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    justifyContent: 'center',
    marginLeft: 20,
    padding: 20,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: 350,
  },
  healthRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    width: 350,
  },
  input: {
    borderRadius: 5,
    borderWidth: 1,
    height: 40,
    margin: 12,
    padding: 10,
    width: 300,
  },
  link: {
    marginVertical: 20
  },
  linkText: {
    color: "rgba(5, 113, 59, 1)",
    marginTop: 10,
    textDecorationLine: "underline",
  },
  scrollContent: {
    alignItems: "center",
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 20,
  },
  text: {
    fontSize: 16,
    paddingLeft: 10,
  },
});
