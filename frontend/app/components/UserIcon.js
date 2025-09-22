import AntDesign from '@expo/vector-icons/AntDesign';
import { Text, StyleSheet, Platform, View } from 'react-native';

function UserIcon() {
    return (
        <View style={styles.container}>
            <AntDesign name="adduser" size={80} color="#3b3636" />
            <Text style={styles.title}>User Setup</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 10,
    },
    title: {
        color: '#363b36ff',
        fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir",
        fontSize: 40,
        fontWeight: 'bold',
    }
})

export default UserIcon;