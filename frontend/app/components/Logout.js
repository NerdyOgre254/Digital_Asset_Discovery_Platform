import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';

function Logout({title, onPress, style}) {
    const navigation = useNavigation();
    const logout = async () => {
        // Deletes authtoken and resets navigation to prevent the back button from taking a logged out user back into the app
        await SecureStore.deleteItemAsync('authToken');
        navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
        });
    };

    return (
        <TouchableOpacity style={[styles.button, style]} onPress={logout}>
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
export default Logout;