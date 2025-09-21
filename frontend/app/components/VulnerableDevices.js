import { View, StyleSheet, Text } from 'react-native';

const VulnerableDevices = ({ vulnerable_devices = 0, total_vulnerabilities = 0, critical_vulns = 0, high_vulns = 0 }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Vulnerability Summary</Text>
      <Text style={styles.row}><Text style={styles.label}>Vulnerable devices:</Text> {vulnerable_devices}</Text>
      <Text style={styles.row}><Text style={styles.label}>Total vulnerabilities:</Text> {total_vulnerabilities}</Text>
      <Text style={styles.row}><Text style={styles.label}>Critical:</Text> {critical_vulns}</Text>
      <Text style={styles.row}><Text style={styles.label}>High:</Text> {high_vulns}</Text>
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
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  row: {
    marginBottom: 4,
    fontSize: 14,
  },
  label: {
    fontWeight: '600',
    color: '#666',
  },
});

export default VulnerableDevices;