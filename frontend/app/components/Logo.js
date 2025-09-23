import { Text, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../theme';
function Logo(props) {
    return (
        <Text style={[styles.heading, props.style]}>Scan House</Text>
    );
}
const styles = StyleSheet.create({
    heading: {
        alignSelf: 'center',
        backgroundColor: colors.white,
        borderColor: colors.borderLight,
        borderRadius: borderRadius.sm,
        borderWidth: 1,
        color: colors.iconGrey,
        ...typography.displayMedium,
        marginHorizontal: spacing.lg,
        padding: spacing.sm,
    }
})
export default Logo;