import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { colors, spacing, borderRadius } from '../theme';

function AppButton({title, onPress, style}) {
    return (
        <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
            <Text style={styles.text}>{title}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: 'center',
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        borderRadius: borderRadius.sm,
        borderWidth: 1,
        justifyContent: 'center',
        marginVertical: spacing.sm,
        padding: spacing.md,
        width: 180,
    },
    text: {
        color: colors.white,
        fontSize: 18,
        fontWeight: 'bold'
    }
})
export default AppButton;