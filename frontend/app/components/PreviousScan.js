import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, borderRadius, shadows, typography, commonStyles } from '../theme';

export default function PreviousScan({
  title,
  subtitle,
  status,
  style,
}) {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return colors.success;
      case 'in_progress': return colors.warning;
      case 'failed': return colors.danger;
      default: return colors.textSecondary;
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          {status && (
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) }]}>
              <Text style={styles.statusText}>{status.toUpperCase()}</Text>
            </View>
          )}
        </View>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.default,
    shadowOpacity: 0.1,
    elevation: 3,
  },
  content: {
    flex: 1,
  },
  header: {
    ...commonStyles.flexRowBetween,
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
    color: colors.textDark,
    flex: 1,
  },
  subtitle: {
    ...typography.captionMedium,
    lineHeight: 18,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.lg,
    marginLeft: spacing.sm,
  },
  statusText: {
    ...typography.caption2,
    fontWeight: '600',
    color: colors.white,
  },
});
