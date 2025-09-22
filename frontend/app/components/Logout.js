import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';

function Logout({title, style}) {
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
        alignItems: 'center',
        backgroundColor: '#eb4d4b',
        borderColor: '#eb4d4b',
        borderRadius: 5,
        borderWidth: 1,
        display: 'block',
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
export default Logout;