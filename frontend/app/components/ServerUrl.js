// ServerUrl.js
import { useState, useEffect } from 'react';
import { View } from 'react-native';
import { Text as UIText } from '../@/components/ui/text';
import { Input } from '../@/components/ui/input';
import { Button } from '../@/components/ui/button';
import * as SecureStore from 'expo-secure-store';

export default function BaseUrlBox({ style, onBaseUrlChange }) {
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync('app.baseUrl');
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
    const val = value.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(val)) {
      setMsg('Please enter a valid URL starting with http:// or https://');
      return;
    }
    try {
      await SecureStore.setItemAsync('app.baseUrl', val);
      setMsg('Saved ✓');
      if (onBaseUrlChange) onBaseUrlChange(val);
      setTimeout(() => setMsg(null), 2000);
    } catch (err) {
      setMsg('Error saving URL: ' + err);
    }
  };

  return (
    <View className="gap-xs" style={style}>
      <UIText className="text-body font-semibold">API Base URL</UIText>
      <Input
        value={value}
        onChangeText={setValue}
        placeholder="e.g. http://192.168.0.49"
        autoCapitalize="none"
        inputMode="url"
        className="w-80 bg-white"
      />
      <Button onPress={save} className="bg-grey-icon">
        <UIText className="text-button text-white">Save Base URL</UIText>
      </Button>
      {msg ? (
        <UIText
          className="text-body-small"
          style={{ color: msg.includes('Saved') ? '#4caf50' : '#d32f2f' }}
        >
          {msg}
        </UIText>
      ) : null}
    </View>
  );
}
