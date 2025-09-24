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
import { Button as UIButton } from "../components/ui/button";
import { Text as UIText } from "../components/ui/text";
import ServerUrl from "../components/ServerUrl";
import DatabaseIcon from "../components/DatabaseIcon";
import { checkBackendHealth, createDatabase, login } from "../hooks/useApi";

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
    try {
      setChecking(true);
      await checkBackendHealth();
      setHealth("ok");
    } catch {
      setHealth("fail");
    } finally {
      setChecking(false);
    }
  };

  const getToken = async ({ username, password }) => {
    try {
      await login(username, password);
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
    setErrorMsg(null);

    if (!username?.trim() || !password) {
      Alert.alert("Error", "Username and password are required");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      await createDatabase(username, password);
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
          <View className="bg-surface rounded-lg p-lg mb-xl mt-xs mx-lg items-center">
            <ServerUrl />
            {/* Tiny backend status row */}
            <View className="flex-row items-center justify-between mb-sm w-full">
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

          <View className="bg-surface rounded-lg p-lg mx-lg items-center">
            <Text className="text-text text-body pl-sm self-start">Username</Text>
            <Controller
              control={control}
              name="username"
              rules={{ required: "Username is required" }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="bg-white border border-border rounded-sm p-sm h-10 m-md w-80"
                  placeholder="Enter username"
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
                  className="bg-white border border-border rounded-sm p-sm h-10 m-md w-80"
                  placeholder="Enter password"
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
                  className="bg-white border border-border rounded-sm p-sm h-10 m-md w-80"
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
              <UIButton onPress={handleSubmit(onSubmit)}>
                <UIText>Create DB</UIText>
              </UIButton>
            )}
          </View>

          <View className="my-lg">
            <Button
              size="lg"
              onPress={() => navigation.replace("Login")}
            >
              <UIText>Go to Login</UIText>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

