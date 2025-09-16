// ServerUrl.js
import React, { useState, useEffect } from "react";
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
      } catch (err) {
        console.warn("Failed to load base URL", err);
      }
    })();
  }, []);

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
      console.warn("Failed to save base URL", err);
    }
  };

  return (
    <View style={[{ gap: 6 }, style]}>
      <Text style={{ fontWeight: "600" }}>API Base URL</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="e.g. http://192.168.0.49"
        autoCapitalize="none"
        inputMode="url"
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
        }}
      />
      <TouchableOpacity
        onPress={save}
        style={{ padding: 10, backgroundColor: '#363b36ff', borderRadius: 8 }}
      >
        <Text style={{ color: "#fff", textAlign: "center" }}>
          Save Base URL
        </Text>
      </TouchableOpacity>
      {msg ? (
        <Text style={{ color: msg.includes("Saved") ? "green" : "red" }}>
          {msg}
        </Text>
      ) : null}
    </View>
  );
}
