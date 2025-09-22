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
        alignItems: 'center',
        backgroundColor: '#eb4d4b',
        borderColor: '#eb4d4b',
        borderRadius: 5,
        borderWidth: 1,
        justifyContent: 'center',
        marginVertical: 10,
        padding: 15,
        width: 180,
    },
    text: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold'
    }
})
export default AppButton;