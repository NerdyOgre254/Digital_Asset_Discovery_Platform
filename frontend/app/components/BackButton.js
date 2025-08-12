import React from 'react';
import {Pressable, Text, StyleSheet, } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function BackButton ({

    label = '< Back',
    fallbackRoute = 'Home',
    style,
    textStyle,
    onPress,
}) {
    const navigation = useNavigation();

    const handlePress = () => {
        if (onPress) return onPress();
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.navigate(fallbackRoute);
    };

    return (
    <Pressable onPress={handlePress} style={[styles.button, style]} hitSlop={10}>
        <Text style= {[styles.text, textStyle]}>{label} </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 6,
        backgroundColor: 'rgba(231, 107, 134, 0.77)',
        alignSelf: 'flex-start',
    },
    text: {
        fontSize: 16,
        fontWeight: '500',
    },
});