import { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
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
      <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.7}>
        <View style={styles.header}>
          <Text style={styles.heading}>Device #{id}</Text>
          <View style={[styles.cveButton, cve_count > 0 && styles.cveButtonHighlight]}>
            <MaterialCommunityIcons
              name={cve_count > 0 ? "shield-alert" : "shield-search"}
              size={20}
              color={cve_count > 0 ? "#d32f2f" : "#48585fff"}
            />
            <Text style={[styles.cveText, cve_count > 0 && styles.cveTextHighlight]}>
              {cve_count > 0 ? `${cve_count} CVEs` : 'View CVEs'}
            </Text>
          </View>
        </View>
        {hostname && <Text style={styles.row}><Text style={styles.label}>Hostname:</Text> {hostname}</Text>}
        {ipfour && <Text style={styles.row}><Text style={styles.label}>IPv4:</Text> {ipfour}</Text>}
        {ipsix && <Text style={styles.row}><Text style={styles.label}>IPv6:</Text> {ipsix}</Text>}
        {mac && <Text style={styles.row}><Text style={styles.label}>MAC:</Text> {mac}</Text>}
        <Text style={styles.row}><Text style={styles.label}>First seen:</Text> {formatDate(firstscanned)}</Text>
        <Text style={styles.row}><Text style={styles.label}>Last seen:</Text> {formatDate(lastscanned)}</Text>
      </TouchableOpacity>

      <DeviceCVEModal
        visible={modalVisible}
        onClose={handleCloseModal}
        device={deviceData}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderColor: '#48585fff',
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 12,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  heading: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  label: {
    color: '#666',
    fontWeight: '600',
  },
  row: {
    fontSize: 14,
    marginBottom: 4,
  },
});

export default ShowDevice;