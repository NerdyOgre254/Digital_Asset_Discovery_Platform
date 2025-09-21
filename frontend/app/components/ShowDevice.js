import { View, StyleSheet, Text } from 'react-native'

const ShowDevice = ({ id, hostname, ipfour, ipsix, mac, firstscanned, lastscanned }) => {
  return (
    <View style = {styles.container}>
        <Text><Text style={styles.heading}>Device ID:</Text> {id}</Text>
        <Text></Text>
        <Text><Text style={styles.subheading}>Hostname:</Text> {hostname}</Text>
        <Text><Text style={styles.subheading}>IPv4 address:</Text> {ipfour}</Text>
        <Text><Text style={styles.subheading}>IPv6 address:</Text> {ipsix}</Text>
        <Text><Text style={styles.subheading}>MAC address:</Text> {mac}</Text>
        <Text><Text style={styles.subheading}>First scanned:</Text> {firstscanned}</Text>
        <Text><Text style={styles.subheading}>Last scanned:</Text> {lastscanned}</Text>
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

export default ShowDevice