import { Modal, View } from "react-native";
import DeviceCVEs from "./DeviceCVEs";
import { useDeviceCVEs } from "../hooks/useApi";

const DeviceCVEModal = ({ visible, onClose, device }) => {
  const {
    data: cves,
    error,
    isLoading: loading,
    mutate: refreshCVEs,
  } = useDeviceCVEs(visible && device?.id ? device.id : null);
  const cvesArray = Array.isArray(cves) ? cves : [];

  const getDeviceName = () => {
    if (device?.hostname) return device.hostname;
    if (device?.ipfour) return device.ipfour;
    return `Device #${device?.id || "Unknown"}`;
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-modal-overlay px-4">
        <View className="bg-background-light rounded-lg max-w-full max-h-full w-full">
          <DeviceCVEs
            deviceName={getDeviceName()}
            cves={cvesArray}
            loading={loading}
            error={error?.message || error}
            onRefresh={refreshCVEs}
            onClose={onClose}
          />
        </View>
      </View>
    </Modal>
  );
};

export default DeviceCVEModal;
