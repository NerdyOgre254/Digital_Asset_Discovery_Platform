import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';
function Logo(props) {
    return (
        <Text style={[styles.heading, props.style]}>Scan House</Text>
    );
}
const styles = StyleSheet.create({
    heading: {
        fontFamily: 'PlayfairDisplay_900Black',
        fontSize: 40,
        color: '#363b36ff',
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#da5e5eff',
        borderRadius: 5,
        padding: 10,
        marginHorizontal: 20,
        alignSelf: 'center',
    }
})
export default Logo;