import { View, StyleSheet, Text } from 'react-native';

const ShowDevice = ({ id, hostname, ipfour, ipsix, mac, firstscanned, lastscanned }) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleString();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Device #{id}</Text>
      {hostname && <Text style={styles.row}><Text style={styles.label}>Hostname:</Text> {hostname}</Text>}
      {ipfour && <Text style={styles.row}><Text style={styles.label}>IPv4:</Text> {ipfour}</Text>}
      {ipsix && <Text style={styles.row}><Text style={styles.label}>IPv6:</Text> {ipsix}</Text>}
      {mac && <Text style={styles.row}><Text style={styles.label}>MAC:</Text> {mac}</Text>}
      <Text style={styles.row}><Text style={styles.label}>First seen:</Text> {formatDate(firstscanned)}</Text>
      <Text style={styles.row}><Text style={styles.label}>Last seen:</Text> {formatDate(lastscanned)}</Text>
    </View>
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