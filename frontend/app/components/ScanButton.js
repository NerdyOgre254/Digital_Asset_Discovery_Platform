import {TouchableOpacity, Text} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ScanButton ({
    fallbackRoute = 'Home',
    style,
    textStyle,
    onPress,
}) {
    const navigation = useNavigation();

    const handlePress = () => {
        if (onPress) return onPress();
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.navigate(fallbackRoute);
    };

    return (
    <TouchableOpacity onPress={handlePress} className="items-center bg-primary rounded-sm flex-row mt-sm px-md py-xs w-32" style={style} hitSlop={10}>
        <MaterialCommunityIcons name="access-point-network" size={24} color="white" />
        <Text className="text-white text-xl font-bold pl-lg" style={textStyle}>Scan</Text>
        </TouchableOpacity>
    );
}