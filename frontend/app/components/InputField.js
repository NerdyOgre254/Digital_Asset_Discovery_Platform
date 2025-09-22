import { View, StyleSheet, TextInput } from 'react-native';

function InputField({ value, onChangeText, placeholder }) {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}                      
        onChangeText={onChangeText}     
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  input: {
    backgroundColor: 'white',
    borderColor: '#3b3636',
    borderRadius: 5,
    borderWidth: 1,
    padding: 10,
    width: 300,
  },
});

export default InputField;
