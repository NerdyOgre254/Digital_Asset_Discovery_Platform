import React from 'react';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Text, StyleSheet, Platform, View } from 'react-native';

function UserIcon(props) {
    return (
        <View style={styles.container}>
            <AntDesign name="adduser" size={80} color="#3b3636" />
            <Text style={styles.title}>User Setup</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 10,
    },
    title: {
        fontSize: 40,
        fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir",
        color: '#363b36ff',
        fontWeight: 'bold',
    }
})

export default UserIcon;