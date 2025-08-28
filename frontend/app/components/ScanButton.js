import {TouchableOpacity, Text, StyleSheet, } from 'react-native';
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
    <TouchableOpacity onPress={handlePress} style={[styles.button, style]} hitSlop={10}>
        <MaterialCommunityIcons name="access-point-network" size={24} color="white" />
        <Text style= {[styles.text, textStyle]}>Scan</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        backgroundColor: '#eb4d4b',
        borderRadius: 5,
        flexDirection: 'row',
        marginTop: 10,
        paddingHorizontal: 15,
        paddingVertical: 6,
        width: 130
    },
    text: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        paddingLeft: 20, 
    },
});