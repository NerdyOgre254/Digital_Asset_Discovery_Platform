import { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text as UIText } from '../@/components/ui/text';
import DeviceCVEModal from './DeviceCVEModal';

const ShowDevice = ({
  id,
  hostname,
  ipfour,
  ipsix,
  mac,
  firstscanned,
  lastscanned,
  cve_count = 0,
}) => {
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
    cve_count,
  };

  const handlePress = () => {
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        className="bg-white border border-background rounded-lg p-md mb-md shadow-default"
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <View className="flex-row justify-between items-center mb-sm">
          <UIText className="text-body text-text font-bold mb-sm">
            Device #{id}
          </UIText>
          <View
            className={`flex-row items-center gap-xs ${cve_count > 0 ? 'bg-overlay p-xs rounded-sm' : ''}`}
          >
            <MaterialCommunityIcons
              name={cve_count > 0 ? 'shield-alert' : 'shield-search'}
              size={20}
              color={cve_count > 0 ? '#d32f2f' : '#48585fff'}
            />
            <UIText
              className={`text-body-small ${cve_count > 0 ? 'text-status-error font-semibold' : 'text-text-secondary'}`}
            >
              {cve_count > 0 ? `${cve_count} CVEs` : 'View CVEs'}
            </UIText>
          </View>
        </View>
        {hostname && (
          <UIText className="text-body-small mb-xs">
            <UIText className="text-text-secondary font-semibold">
              Hostname:
            </UIText>{' '}
            {hostname}
          </UIText>
        )}
        {ipfour && (
          <UIText className="text-body-small mb-xs">
            <UIText className="text-text-secondary font-semibold">IPv4:</UIText>{' '}
            {ipfour}
          </UIText>
        )}
        {ipsix && (
          <UIText className="text-body-small mb-xs">
            <UIText className="text-text-secondary font-semibold">IPv6:</UIText>{' '}
            {ipsix}
          </UIText>
        )}
        {mac && (
          <UIText className="text-body-small mb-xs">
            <UIText className="text-text-secondary font-semibold">MAC:</UIText>{' '}
            {mac}
          </UIText>
        )}
        <UIText className="text-body-small mb-xs">
          <UIText className="text-text-secondary font-semibold">
            First seen:
          </UIText>{' '}
          {formatDate(firstscanned)}
        </UIText>
        <UIText className="text-body-small mb-xs">
          <UIText className="text-text-secondary font-semibold">
            Last seen:
          </UIText>{' '}
          {formatDate(lastscanned)}
        </UIText>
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
