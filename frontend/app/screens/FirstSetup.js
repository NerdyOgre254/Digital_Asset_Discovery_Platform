import { useState } from "react";
import Screen from "../components/Screen";
import {
  KeyboardAvoidingView,
  ScrollView,
  View,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { Input } from "@/components/ui/input";
import { useForm, Controller } from "react-hook-form";
import { useNavigation } from "@react-navigation/native";
import BackButton from "../components/BackButton";
import { Button as UIButton } from "@/components/ui/button";
import { Text as UIText } from "@/components/ui/text";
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
      Alert.alert("Success", "Authentication token retrieved!", [
        { text: "OK", onPress: () => navigation.replace("Dashboard") },
      ]);
    } catch (e) {
      const msg = e?.message || "Login failed";
      setErrorMsg(msg);
      Alert.alert("Login failed", msg);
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
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <BackButton fallbackRoute="Home" className="self-start ml-lg mt-md" />
        <ScrollView
          contentContainerStyle={{
            alignItems: "center",
            flexGrow: 1,
            justifyContent: "center",
            paddingBottom: 24,
          }}
        >
          <DatabaseIcon title="Create Database" />
          <View className="bg-surface rounded-lg p-lg mb-xl mt-xs mx-lg items-center">
            <ServerUrl />
            {/* Tiny backend status row */}
            <View className="flex-row items-center justify-between mb-sm w-full">
              <UIButton
                onPress={checkBackend}
                disabled={checking}
                variant="link"
                className="h-auto py-0"
              >
                <UIText className="text-status-success mt-sm underline">
                  {checking ? "Checking server…" : "Check backend status"}
                </UIText>
              </UIButton>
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

          <View className="bg-surface rounded-lg px-sm py-lg mx-lg items-center">
            <UIText className="text-text text-body pl-sm self-start">
              Username
            </UIText>
            <Controller
              control={control}
              name="username"
              rules={{ required: "Username is required" }}
              render={({ field: { onChange, value } }) => (
                <Input
                  className="w-80 m-md bg-white"
                  placeholder="Enter username"
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  returnKeyType="next"
                />
              )}
            />
            {errors.username ? (
              <UIText className="text-status-error text-xs mt-xs">
                {String(errors.username.message)}
              </UIText>
            ) : null}

            <UIText className="text-text text-body pl-sm self-start">
              Password
            </UIText>
            <Controller
              control={control}
              name="password"
              rules={{
                required: "Password is required",
                minLength: { value: 6, message: "Min 6 characters" },
              }}
              render={({ field: { onChange, value } }) => (
                <Input
                  className="w-80 m-md bg-white"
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
              <UIText className="text-status-error text-xs mt-xs">
                {String(errors.password.message)}
              </UIText>
            ) : null}

            <UIText className="text-text text-body pl-sm self-start">
              Confirm Password
            </UIText>
            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: "Confirm your password",
                validate: (v) =>
                  v === getValues("password") || "Passwords do not match",
              }}
              render={({ field: { onChange, value } }) => (
                <Input
                  className="w-80 m-md bg-white"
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
              <UIText className="text-status-error text-xs mt-xs">
                {String(errors.confirmPassword.message)}
              </UIText>
            ) : null}

            {errorMsg ? (
              <UIText className="text-status-error text-xs mt-xs">
                {errorMsg}
              </UIText>
            ) : null}

            {isSubmitting ? (
              <ActivityIndicator />
            ) : (
              <UIButton onPress={handleSubmit(onSubmit)}>
                <UIText>Create DB</UIText>
              </UIButton>
            )}
          </View>

          <View className="my-lg">
            <UIButton size="lg" onPress={() => navigation.replace("Login")}>
              <UIText>Go to Login</UIText>
            </UIButton>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
