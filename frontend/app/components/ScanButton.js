import {TouchableOpacity, Text, StyleSheet, } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius } from '../theme';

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
        <MaterialCommunityIcons name="access-point-network" size={24} color={colors.white} />
        <Text style= {[styles.text, textStyle]}>Scan</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderRadius: borderRadius.sm,
        flexDirection: 'row',
        marginTop: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        width: 130
    },
    text: {
        color: colors.white,
        fontSize: 20,
        fontWeight: 'bold',
        paddingLeft: spacing.lg,
    },
});