import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, StyleSheet, Platform, View } from 'react-native';



export default function LoginIcon({ title }) {
    return (
        <View style={styles.container}>
            <MaterialCommunityIcons name='account-circle-outline' size={90} color='#3b3636'/>
            <Text style={styles.title}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 30,
    },
    title: {
        color: '#363b36ff',
        fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir",
        fontSize: 50,
        fontWeight: 'bold',
    }
})