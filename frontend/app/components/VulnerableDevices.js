import { View, Text } from 'react-native';
import { colors, spacing, typography, commonStyles } from '../theme';

const VulnerableDevices = ({ vulnerable_devices = 0, total_vulnerabilities = 0, critical_vulns = 0, high_vulns = 0 }) => {
  return (
    <View style={commonStyles.card}>
      <Text style={[typography.body, { fontWeight: 'bold', marginBottom: spacing.sm }]}>Vulnerability Summary</Text>
      <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Vulnerable devices:</Text> {vulnerable_devices}</Text>
      <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Total vulnerabilities:</Text> {total_vulnerabilities}</Text>
      <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Critical:</Text> {critical_vulns}</Text>
      <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>High:</Text> {high_vulns}</Text>
    </View>
  );
};


export default VulnerableDevices;