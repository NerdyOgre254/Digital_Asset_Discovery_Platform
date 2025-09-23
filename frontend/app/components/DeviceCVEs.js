import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';

const CVEItem = ({ cve }) => {
  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL': return colors.error;
      case 'HIGH': return colors.orangeDark;
      case 'MEDIUM': return colors.yellowDark;
      case 'LOW': return colors.greenDark;
      default: return colors.textSecondary;
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString();
  };

  const formatScore = (score) => {
    if (!score || score === 'NaN') return 'N/A';
    return parseFloat(score).toFixed(1);
  };

  return (
    <View style={styles.cveItem}>
      <View style={styles.cveHeader}>
        <Text style={styles.cveId}>{cve.cve_id}</Text>
        {cve.base_severity && (
          <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(cve.base_severity) }]}>
            <Text style={styles.severityText}>{cve.base_severity}</Text>
          </View>
        )}
      </View>

      <Text style={styles.cveDescription} numberOfLines={3}>
        {cve.description || 'No description available'}
      </Text>

      <View style={styles.cveDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Score:</Text>
          <Text style={styles.detailValue}>{formatScore(cve.base_score)}</Text>
        </View>
        {cve.matched_cpe && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>CPE:</Text>
            <Text style={styles.detailValue} numberOfLines={1}>{cve.matched_cpe}</Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Published:</Text>
          <Text style={styles.detailValue}>{formatDate(cve.published_date)}</Text>
        </View>
      </View>
    </View>
  );
};

const DeviceCVEs = ({ deviceName, cves, loading, error, onRefresh, onClose }) => {
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.background} />
        <Text style={styles.loadingText}>Loading CVEs...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={48} color={colors.error} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="shield-alert" size={24} color={colors.error} />
          <Text style={styles.title}>CVEs for {deviceName}</Text>
        </View>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <MaterialCommunityIcons name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {cves && cves.length > 0 ? (
        <FlatList
          data={cves}
          keyExtractor={(item) => `${item.device_id}-${item.cve_id}`}
          renderItem={({ item }) => <CVEItem cve={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="shield-check" size={48} color={colors.greenDark} />
          <Text style={styles.emptyTitle}>No CVEs Found</Text>
          <Text style={styles.emptySubtitle}>This device has no known vulnerabilities</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    maxHeight: '80%',
    minHeight: 300,
  },
  header: {
    ...commonStyles.flexRowBetween,
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.greyLight,
  },
  headerLeft: {
    ...commonStyles.flexRowCenter,
    flex: 1,
  },
  title: {
    ...typography.bodyLarge,
    fontWeight: 'bold',
    marginLeft: spacing.sm,
  },
  closeButton: {
    padding: spacing.xs,
  },
  listContent: {
    padding: spacing.md,
  },
  cveItem: {
    backgroundColor: colors.greyVeryLight,
    padding: spacing.sm + spacing.xs,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.background,
  },
  cveHeader: {
    ...commonStyles.flexRowBetween,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cveId: {
    ...typography.body,
    fontWeight: 'bold',
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  severityText: {
    ...typography.caption,
    color: colors.white,
  },
  cveDescription: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  cveDetails: {
    borderTopWidth: 1,
    borderTopColor: colors.greyLight,
    paddingTop: spacing.sm,
  },
  detailRow: {
    ...commonStyles.flexRow,
    marginBottom: spacing.xs,
  },
  detailLabel: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.lightGrey,
    width: 80,
  },
  detailValue: {
    ...typography.caption,
    color: colors.textLight,
    flex: 1,
  },
  separator: {
    height: spacing.sm + spacing.xs,
  },
  loadingContainer: {
    ...commonStyles.flexCenter,
    padding: spacing.xl + spacing.sm,
  },
  loadingText: {
    marginTop: spacing.sm + spacing.xs,
    ...typography.body,
    color: colors.textSecondary,
  },
  errorContainer: {
    ...commonStyles.flexCenter,
    padding: spacing.xl + spacing.sm,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
    marginVertical: spacing.md,
  },
  retryButton: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg - spacing.xs,
    paddingVertical: spacing.sm + spacing.xs/2,
    borderRadius: 6,
  },
  retryText: {
    ...typography.buttonText,
  },
  emptyContainer: {
    ...commonStyles.flexCenter,
    padding: spacing.xl + spacing.sm,
  },
  emptyTitle: {
    ...typography.bodyLarge,
    fontWeight: 'bold',
    marginTop: spacing.md,
  },
  emptySubtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});

export default DeviceCVEs;