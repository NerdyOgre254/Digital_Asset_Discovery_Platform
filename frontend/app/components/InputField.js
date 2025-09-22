import { StyleSheet, TextInput } from 'react-native';
import { colors, spacing, borderRadius } from '../theme';

function InputField({ value, onChangeText, placeholder, style }) {
  return (
    <TextInput
      style={[styles.input, style]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      autoCapitalize="none"
      autoCorrect={false}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    padding: spacing.sm,
    width: 300,
    margin: spacing.sm,
  },
});

export default InputField;
