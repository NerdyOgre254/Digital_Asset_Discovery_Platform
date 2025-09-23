import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import AppButton from './AppButton';

function Logout({title}) {
    const navigation = useNavigation();
    const logout = async () => {
        // Deletes authtoken and resets navigation to prevent the back button from taking a logged out user back into the app
        await SecureStore.deleteItemAsync('authToken');
        navigation.reset({
            index: 0,
            routes: [{ name: 'Home' }],
        });
    };

    return (
        <AppButton
            title={title}
            onPress={logout}
            size="large"
        />
    );
}

export default Logout;