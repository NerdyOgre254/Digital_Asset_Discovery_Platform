import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, StyleSheet, Platform, View } from 'react-native';
import { colors, spacing, typography, commonStyles } from '../theme';

export default function DatabaseIcon({ title }) {
    return (
        <View style={styles.container}>
            <MaterialCommunityIcons name='database-plus' size={90} color={colors.border} />
            <Text style={styles.title}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...commonStyles.flexCenter,
        marginVertical: spacing.xl,
    },
    title: {
        ...typography.displayMedium,
        color: colors.iconGrey,
        fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir",
    }
})