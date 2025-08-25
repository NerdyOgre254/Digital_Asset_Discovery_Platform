import React from 'react';
import { Text, View, StyleSheet, TextInput } from 'react-native';

function InputField({children}) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{children}</Text>
            <TextInput placeholder={children} style={styles.input}></TextInput>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
    },
    input: {
        borderColor: '#3b3636',
        borderWidth: 1,
        borderRadius: 5,
        backgroundColor: 'white',
        padding: 10,
        width: 300,

    },
    title: {
        marginBottom: 10,
    }
})

export default InputField;