import { Modal, View } from 'react-native';
import DeviceCVEs from './DeviceCVEs';
import { useDeviceCVEs } from '../hooks/useApi';

const DeviceCVEModal = ({ visible, onClose, device }) => {
  const { data: cves, error, isLoading: loading, mutate: refreshCVEs } = useDeviceCVEs(visible && device?.id ? device.id : null);
  const cvesArray = Array.isArray(cves) ? cves : [];

  const handleClose = () => {
    onClose();
  };

  const getDeviceName = () => {
    if (device?.hostname) return device.hostname;
    if (device?.ipfour) return device.ipfour;
    return `Device #${device?.id || 'Unknown'}`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View className="flex-1 justify-center items-center bg-modal-overlay">
        <View className="bg-background-light rounded-lg p-lg m-lg max-w-full max-h-full">
          <DeviceCVEs
            deviceName={getDeviceName()}
            cves={cvesArray}
            loading={loading}
            error={error?.message || error}
            onRefresh={refreshCVEs}
            onClose={handleClose}
          />
        </View>
      </View>
    </Modal>
  );
};


export default DeviceCVEModal;