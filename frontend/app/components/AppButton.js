import React from 'react'
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

function AppButton({title, onPress, style}) {
    return (
        <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
            <Text style={[styles.text, style]}>{title}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: "white",
        borderWidth: 1,
        borderRadius: 5,
        borderColor: '#dd2a2aff',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
        marginVertical: 10, 
        width: 180,
        display: 'block'
    },
    text: {
        color: '#3b3636',
        fontSize: 18, 
        fontWeigth: 'bold'
    }
})

export default AppButton;
