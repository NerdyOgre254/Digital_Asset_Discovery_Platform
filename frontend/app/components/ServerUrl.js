// ServerUrl.js
import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import * as SecureStore from "expo-secure-store";
import { colors, spacing, typography, commonStyles } from '../theme';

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
      } catch (err) {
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
    <View style={[{ gap: spacing.xs }, style]}>
      <Text style={[typography.body, { fontWeight: "600" }]}>API Base URL</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="e.g. http://192.168.0.49"
        autoCapitalize="none"
        inputMode="url"
        style={[commonStyles.input, { padding: spacing.sm }]}
      />
      <TouchableOpacity
        onPress={save}
        style={[commonStyles.buttonSecondary, { backgroundColor: colors.iconGrey }]}
      >
        <Text style={[typography.buttonText, { textAlign: "center" }]}>
          Save Base URL
        </Text>
      </TouchableOpacity>
      {msg ? (
        <Text style={[typography.bodySmall, { color: msg.includes("Saved") ? colors.success : colors.error }]}>
          {msg}
        </Text>
      ) : null}
    </View>
  );
}

