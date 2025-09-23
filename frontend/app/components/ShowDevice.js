import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DeviceCVEModal from './DeviceCVEModal';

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
      <TouchableOpacity className="bg-white border border-background rounded-lg p-md mb-md shadow-default" onPress={handlePress} activeOpacity={0.7}>
        <View className="flex-row justify-between items-center mb-sm">
          <Text className="text-body text-text font-bold mb-sm">Device #{id}</Text>
          <View className={`flex-row items-center gap-xs ${cve_count > 0 ? 'bg-overlay p-xs rounded-sm' : ''}`}>
            <MaterialCommunityIcons
              name={cve_count > 0 ? "shield-alert" : "shield-search"}
              size={20}
              color={cve_count > 0 ? "#d32f2f" : "#48585fff"}
            />
            <Text className={`text-body-small ${cve_count > 0 ? 'text-status-error font-semibold' : 'text-text-secondary'}`}>
              {cve_count > 0 ? `${cve_count} CVEs` : 'View CVEs'}
            </Text>
          </View>
        </View>
        {hostname && <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">Hostname:</Text> {hostname}</Text>}
        {ipfour && <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">IPv4:</Text> {ipfour}</Text>}
        {ipsix && <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">IPv6:</Text> {ipsix}</Text>}
        {mac && <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">MAC:</Text> {mac}</Text>}
        <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">First seen:</Text> {formatDate(firstscanned)}</Text>
        <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">Last seen:</Text> {formatDate(lastscanned)}</Text>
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