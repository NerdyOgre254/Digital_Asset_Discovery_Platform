import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BackButton from './BackButton';
import { colors, spacing, typography } from '../theme';

export default function TopBar({ title = 'Screen', onBack, onNotifications, onSettings }) {
  return (
    <View style={styles.topBar}>
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.icons}>
        <TouchableOpacity onPress={onNotifications} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="bell-outline" size={28} color={colors.white} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSettings} style={{ marginLeft: spacing.lg }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="cog-outline" size={28} color={colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  icons: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: 100,
  },
  title: {
    ...typography.titleLarge,
    flex: 1,
    textAlign: 'center',
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.md,
    minHeight: 48,
    marginLeft: spacing.lg,
    marginRight: spacing.sm,
  },
});
