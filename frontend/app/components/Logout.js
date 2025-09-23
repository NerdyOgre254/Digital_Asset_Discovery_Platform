import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography, commonStyles } from '../theme';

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
        ...commonStyles.button,
        borderColor: colors.primary,
        borderWidth: 1,
        marginVertical: spacing.sm,
        padding: spacing.md,
        width: 180,
    },
    text: {
        ...typography.buttonTextLarge,
    }
})
export default Logout;