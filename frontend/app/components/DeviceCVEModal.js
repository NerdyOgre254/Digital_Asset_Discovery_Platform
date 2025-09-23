import { useState, useEffect, useCallback } from 'react';
import { Modal, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { commonStyles } from '../theme';
import DeviceCVEs from './DeviceCVEs';

const DeviceCVEModal = ({ visible, onClose, device }) => {
  const [cves, setCves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadDeviceCVEs = useCallback(async () => {
    if (!device?.id) return;

    setLoading(true);
    setError(null);

    try {
      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setError('Missing authentication or server configuration');
        setLoading(false);
        return;
      }

      const response = await fetch(`${baseUrl}/access/devices/${device.id}/cves`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setCves([]);
        } else {
          setError(`Failed to load CVEs: ${response.status}`);
        }
        setLoading(false);
        return;
      }

      const deviceCves = await response.json();
      setCves(Array.isArray(deviceCves) ? deviceCves : []);
    } catch (error) {
      setError('Something went wrong while loading CVEs');
    }

    setLoading(false);
  }, [device?.id]);

  useEffect(() => {
    if (visible && device?.id) {
      loadDeviceCVEs();
    }
  }, [visible, device?.id, loadDeviceCVEs]);

  const handleClose = () => {
    setCves([]);
    setError(null);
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
      <View style={commonStyles.modalOverlay}>
        <View style={commonStyles.modalContent}>
          <DeviceCVEs
            deviceName={getDeviceName()}
            cves={cves}
            loading={loading}
            error={error}
            onRefresh={loadDeviceCVEs}
            onClose={handleClose}
          />
        </View>
      </View>
    </Modal>
  );
};


export default DeviceCVEModal;