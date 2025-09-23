import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DeviceCVEModal from './DeviceCVEModal';
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';

const ShowDevice = ({ id, hostname, ipfour, ipsix, mac, firstscanned, lastscanned, cve_count = 0 }) => {
  const [modalVisible, setModalVisible] = useState(false);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString();
  };

  const deviceData = {
    id,
    hostname,
    ipfour,
    ipsix,
    mac,
    firstscanned,
    lastscanned,
    cve_count
  };

  const handlePress = () => {
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity style={[commonStyles.card, { backgroundColor: colors.white, borderColor: colors.background, borderWidth: 1, marginBottom: spacing.md }]} onPress={handlePress} activeOpacity={0.7}>
        <View style={[commonStyles.flexRowBetween, { alignItems: 'center', marginBottom: spacing.sm }]}>
          <Text style={[typography.body, { color: colors.text, fontWeight: 'bold', marginBottom: spacing.sm }]}>Device #{id}</Text>
          <View style={[commonStyles.flexRowCenter, { gap: spacing.xs }, cve_count > 0 && { backgroundColor: colors.overlay, padding: spacing.xs, borderRadius: borderRadius.sm }]}>
            <MaterialCommunityIcons
              name={cve_count > 0 ? "shield-alert" : "shield-search"}
              size={20}
              color={cve_count > 0 ? colors.error : colors.background}
            />
            <Text style={[typography.bodySmall, { color: cve_count > 0 ? colors.error : colors.textSecondary, fontWeight: cve_count > 0 ? '600' : 'normal' }]}>
              {cve_count > 0 ? `${cve_count} CVEs` : 'View CVEs'}
            </Text>
          </View>
        </View>
        {hostname && <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Hostname:</Text> {hostname}</Text>}
        {ipfour && <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>IPv4:</Text> {ipfour}</Text>}
        {ipsix && <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>IPv6:</Text> {ipsix}</Text>}
        {mac && <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>MAC:</Text> {mac}</Text>}
        <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>First seen:</Text> {formatDate(firstscanned)}</Text>
        <Text style={[typography.bodySmall, { marginBottom: spacing.xs }]}><Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Last seen:</Text> {formatDate(lastscanned)}</Text>
      </TouchableOpacity>

      <DeviceCVEModal
        visible={modalVisible}
        onClose={handleCloseModal}
        device={deviceData}
      />
    </>
  );
};


export default ShowDevice;