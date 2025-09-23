import { TextInput } from 'react-native';

function InputField({
  value,
  onChangeText,
  placeholder,
  className = '',
  secureTextEntry = false,
  onSubmitEditing,
  ...props
}) {
  const inputClasses = `bg-white border border-border rounded-sm px-sm py-sm h-12 w-80 ${className}`;

  return (
    <TextInput
      className={inputClasses}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      autoCapitalize="none"
      autoCorrect={false}
      secureTextEntry={secureTextEntry}
      onSubmitEditing={onSubmitEditing}
      {...props}
    />
  );
}

export default InputField;
