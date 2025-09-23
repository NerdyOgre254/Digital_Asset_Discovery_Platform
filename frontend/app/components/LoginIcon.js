import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, Platform, View } from 'react-native';

export default function LoginIcon({ title }) {
    return (
        <View className="flex-1 justify-center items-center my-xl">
            <MaterialCommunityIcons name='account-circle-outline' size={90} color="#3b3636" />
            <Text className="text-display-large text-grey-icon" style={{
                fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir"
            }}>{title}</Text>
        </View>
    );
}