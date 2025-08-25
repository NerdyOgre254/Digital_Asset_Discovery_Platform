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
        backgroundColor: '#eb4d4b',
        borderWidth: 1,
        borderRadius: 5,
        borderColor: '#eb4d4b',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
        marginVertical: 10, 
        width: 180,
        display: 'block'
    },
    text: {
        color: 'white',
        fontSize: 18, 
        fontWeight: 'bold'
    }
})
export default AppButton;