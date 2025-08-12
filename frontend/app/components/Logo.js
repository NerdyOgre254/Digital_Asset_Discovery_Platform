import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';

function Logo(props) {
    return (
        <Text style={[styles.heading, props.style]}>ScanHouse</Text>
    );
}

const styles = StyleSheet.create({
    heading: {
        fontFamily: 'PlayfairDisplay_900Black',
        fontSize: 40,
        color: '#181735ff',
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#da5e5eff',
        padding: 3,
        marginHorizontal: 20,
        alignSelf: 'center',
    }
})

export default Logo;