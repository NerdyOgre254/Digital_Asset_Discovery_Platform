// ServerUrl.js
import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import * as SecureStore from "expo-secure-store";

export default function BaseUrlBox({ style, onBaseUrlChange }) {
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync("app.baseUrl");
        if (saved) {
          setValue(saved);
          if (onBaseUrlChange) onBaseUrlChange(saved);
        }
      } catch {
        // Ignore errors loading saved URL
      }
    })();
  }, [onBaseUrlChange]);

  const save = async () => {
    const val = value.trim().replace(/\/+$/, "");
    if (!/^https?:\/\//i.test(val)) {
      setMsg("Please enter a valid URL starting with http:// or https://");
      return;
    }
    try {
      await SecureStore.setItemAsync("app.baseUrl", val);
      setMsg("Saved ✓");
      if (onBaseUrlChange) onBaseUrlChange(val);
      setTimeout(() => setMsg(null), 2000);
    } catch (err) {
      setMsg("Error saving URL: " + err);
    }
  };

  return (
    <View className="gap-xs" style={style}>
      <Text className="text-body font-semibold">API Base URL</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="e.g. http://192.168.0.49"
        autoCapitalize="none"
        inputMode="url"
        className="border border-grey-light rounded-md bg-white text-text px-md py-sm w-80"
      />
      <TouchableOpacity
        onPress={save}
        className="bg-grey-icon rounded-md py-sm px-md"
      >
        <Text className="text-button text-white text-center">
          Save Base URL
        </Text>
      </TouchableOpacity>
      {msg ? (
        <Text className="text-body-small" style={{ color: msg.includes("Saved") ? "#4caf50" : "#d32f2f" }}>
          {msg}
        </Text>
      ) : null}
    </View>
  );
}

