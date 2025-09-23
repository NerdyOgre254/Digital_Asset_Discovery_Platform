import { Text, TouchableOpacity } from 'react-native';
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
        <TouchableOpacity className="bg-white rounded-lg border border-primary my-sm p-md w-45" style={style} onPress={logout}>
            <Text className="text-button-large text-primary text-center" style={style}>{title}</Text>
        </TouchableOpacity>
    );
}

export default Logout;