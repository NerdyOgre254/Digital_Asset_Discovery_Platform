import { View, StyleSheet, Text } from 'react-native'

const VulnerableDevices = ({ vulnerable_devices, total_vulnerabilities, critical_vulns, high_vulns }) => {
  return (
    <View style = {styles.container}>
        <Text><Text style={styles.heading}>Vulnerable Devices:</Text> {vulnerable_devices}</Text>
        <Text><Text style={styles.subheading}>Total vulnerabilities:</Text> {total_vulnerabilities}</Text>
        <Text><Text style={styles.subheading}>Critical vulnerabilities:</Text> {critical_vulns}</Text>
        <Text><Text style={styles.subheading}>High vulnerabilities:</Text> {high_vulns}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "white",
        borderColor: '#48585fff',
        borderRadius: 6,
        borderWidth: 1,
        marginBottom: 12,
        padding: 12,
    },
    heading: {
        fontWeight: '900',
    }, 
    subheading: {
        fontWeight: '700',
    }
})

export default VulnerableDevices;