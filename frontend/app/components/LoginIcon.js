import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, StyleSheet, Platform, View } from 'react-native';



export default function LoginIcon({ title }) {
    return (
        <View style={styles.container}>
            <MaterialCommunityIcons name='lock' size={90} color='#3b3636'/>
            <Text style={styles.title}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 30,
    },
    title: {
        fontSize: 50,
        fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir",
        color: '#363b36ff',
        fontWeight: 'bold',
    }
})