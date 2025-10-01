import { useState } from "react";
import { View, ActivityIndicator, Alert } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";

import { login } from "../hooks/useApi";

import Screen from "../components/Screen";
import LoginIcon from "../components/LoginIcon";
import BackButton from "../components/BackButton";
import { Button } from "@/components/ui/button";
import { Text as UIText } from "@/components/ui/text";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert("Error", "Please enter both username and password");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      await login(username, password);
      Toast.show({
        type: "success",
        text1: "Login Successful",
        text2: "Welcome back!",
        visibilityTime: 2000,
      });
      setTimeout(() => {
        navigation.replace("Dashboard");
      }, 500);
    } catch (error) {
      const message = error.message || "Login failed";
      setErrorMsg(message);
      Alert.alert("Login failed", message);
    }

    setSubmitting(false);
  };

  return (
    <Screen className="bg-background">
      <KeyboardAwareScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        enableAutomaticScroll={true}
        extraScrollHeight={20}
        resetScrollToCoords={{ x: 0, y: 0 }}
      >
        <BackButton
          label="< Back"
          fallbackRoute="Home"
          className="self-start mt-3"
        />

        <View className="flex-1 justify-center items-center px-lg">
          <LoginIcon title="Login" />

          <Card className="w-full max-w-87.5 mt-lg bg-surface border-[#85b4e9] shadow-lg">
            <CardContent className="gap-lg">
              <UIText>Enter your username:</UIText>
              <Input
                placeholder="Username"
                value={username}
                onChangeText={setUsername}
                className="h-12 w-full bg-white"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <UIText>Enter your password:</UIText>
              <View className="relative w-full">
                <Input
                  placeholder="Password"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  onSubmitEditing={handleLogin}
                  className="h-12 pr-12 w-full bg-white"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Button
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-1 top-1 bg-gray-100/80 rounded-md"
                  variant="ghost"
                  size="icon"
                >
                  <MaterialCommunityIcons
                    name={showPassword ? "eye-off" : "eye"}
                    size={22}
                    color="#666"
                  />
                </Button>
              </View>

              {errorMsg && (
                <UIText className="text-status-error">{errorMsg}</UIText>
              )}

              {submitting ? (
                <ActivityIndicator size="large" />
              ) : (
                <Button
                  onPress={handleLogin}
                  className="h-12"
                  variant="destructive"
                >
                  <UIText>Login</UIText>
                </Button>
              )}

              <Button
                onPress={() => navigation.navigate("ForgotPass")}
                className="items-center py-md h-auto"
                variant="link"
              >
                <UIText className="text-primary">FORGOT PASSWORD?</UIText>
              </Button>
            </CardContent>
          </Card>
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
}
