import { Text, StyleSheet } from 'react-native';
function Logo(props) {
    return (
        <Text style={[styles.heading, props.style]}>Scan House</Text>
    );
}
const styles = StyleSheet.create({
    heading: {
        alignSelf: 'center',
        backgroundColor: 'white',
        borderColor: '#da5e5eff',
        borderRadius: 5,
        borderWidth: 1,
        color: '#363b36ff',
        fontSize: 40,
        fontWeight: 'bold',
        marginHorizontal: 20,
        padding: 10,
    }
})
export default Logo;