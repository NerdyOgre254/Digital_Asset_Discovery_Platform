import { useState } from "react";
import Screen from "../components/Screen";
import {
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
  const [health, setHealth] = useState("unknown");
  const [checking, setChecking] = useState(false);

  const checkBackend = async () => {
    const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
    if (!BASE_URL) return setHealth("fail");
    const url = BASE_URL + "/setup/doesexist";
    try {
      setChecking(true);

      const r = await fetch(url);
      await r.text();

      if (r.status < 500) {
        setHealth("ok");
        setChecking(false);
        return;
      }

      setHealth("fail");
    } catch {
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

    const body =
      `username=${encodeURIComponent(username.trim())}` +
      `&password=${encodeURIComponent(password)}`;

    const res = await fetch(url, { method: "POST", headers, body });
    const text = await res.text();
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
      setErrorMsg(msg);
      Alert.alert('Login failed', msg);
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
    <Screen className="bg-background flex-1">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <BackButton fallbackRoute="Home" className="self-start ml-sm mt-md" />
        <ScrollView contentContainerStyle={{ alignItems: 'center', flexGrow: 1, justifyContent: 'center', paddingBottom: 24 }}>
          <DatabaseIcon title="Create Database" />
          <View className="bg-surface rounded-lg p-lg mb-xl mt-xs w-87.5 items-center">
            <ServerUrl />
            {/* Tiny backend status row */}
            <View className="flex-row items-center justify-between mb-sm w-87.5">
              <TouchableOpacity onPress={checkBackend} disabled={checking}>
                <Text className="text-status-success mt-sm underline">{checking ? "Checking server…" : "Check backend status"}</Text>
              </TouchableOpacity>
              <View
                className={`w-2.5 h-2.5 rounded-sm mr-xs mt-sm ${
                  health === "ok"
                    ? "bg-status-success"
                    : health === "fail"
                      ? "bg-status-error"
                      : "bg-text-secondary"
                }`}
              />
            </View>
          </View>

          <View className="bg-surface rounded-lg p-lg ml-lg w-87.5 items-center">
            <Text className="text-text text-body pl-sm self-start">Username</Text>
            <Controller
              control={control}
              name="username"
              rules={{ required: "Username is required" }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="bg-white border border-border rounded-sm p-sm h-10 m-md w-75"
                  placeholder="Username"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="next"
                />
              )}
            />
            {errors.username ? (
              <Text className="text-status-error text-xs mt-xs">
                {String(errors.username.message)}
              </Text>
            ) : null}

            <Text className="text-text text-body pl-sm self-start">Password</Text>
            <Controller
              control={control}
              name="password"
              rules={{
                required: "Password is required",
                minLength: { value: 6, message: "Min 6 characters" },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="bg-white border border-border rounded-sm p-sm h-10 m-md w-75"
                  placeholder="Password"
                  secureTextEntry
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="next"
                />
              )}
            />
            {errors.password ? (
              <Text className="text-status-error text-xs mt-xs">
                {String(errors.password.message)}
              </Text>
            ) : null}

            <Text className="text-text text-body pl-sm self-start">Confirm Password</Text>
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
                  className="bg-white border border-border rounded-sm p-sm h-10 m-md w-75"
                  placeholder="Confirm password"
                  secureTextEntry
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit(onSubmit)}
                />
              )}
            />
            {errors.confirmPassword ? (
              <Text className="text-status-error text-xs mt-xs">
                {String(errors.confirmPassword.message)}
              </Text>
            ) : null}

            {errorMsg ? <Text className="text-status-error text-xs mt-xs">{errorMsg}</Text> : null}

            {isSubmitting ? (
              <ActivityIndicator />
            ) : (
              <AppButton title="Create DB" onPress={handleSubmit(onSubmit)} />
            )}
          </View>

          <View className="my-lg">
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

