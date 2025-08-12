import React from 'react';
import {StyleSheet, View, Text, TextInput, Button, KeyboardAvoidingView, Platform} from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import LoginIcon from '../components/LoginIcon';


export default function ForgotPass() {
 return (
    <Screen>
        
            <BackButton style={styles.back} fallbackRoute="Login" />
            

            <LoginIcon title="Reset Password"/>

            <View style={styles.container}>
            <Text style={styles.title}>Forgot password?</Text>
            <Text style={styles.subtitle}>Enter your email below to reset password</Text>

            <InputField>Email</InputField>
            <AppButton title="Submit" onPress={() => {}} />

            </View>
        </Screen>
 );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        paddingTop: 60,
    },
    back: {
        position: 'absolute',
        top: 15,
        left: 16,
        zIndex: 10,
    },
    title: {
        fontSize: 20,
        marginBottom: 6,
    },
    subtitle: {
        marginBottom: 16
    },
});

