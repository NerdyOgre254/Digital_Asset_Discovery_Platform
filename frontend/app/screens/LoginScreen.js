import React from 'react';
import Screen from '../components/Screen';
import { Image, StyleSheet, View } from 'react-native';
import Logo from '../components/Logo';
import AppButton from '../components/AppButton';
import { createStaticNavigation, useNavigation } from '@react-navigation/native';
import LighthouseLogo from '../components/LighthouseLogo';


function LoginScreen(props) {
    const navigation = useNavigation(); 

    return (
        <Screen style={styles.screen}>
            <LighthouseLogo size={200} gap={0} iconColor="#df260dff" />
            <Logo />
            <View style={styles.box}>
                <AppButton title="Login" onPress={() => navigation.navigate('Login')}/>
                <AppButton title="Register" onPress={() => navigation.navigate('Register')} />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    screen: {
        backgroundColor:'#f0d4d6ff',
        flex: 1,
    },
    box: {
        backgroundColor: '#85b4e9ff',
        borderWidth: 1,
        borderColor: '#3b3636',
        marginVertical: 150,
        paddingVertical: 50,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    logo: {
        width: 150, 
        height: 150,
        alignSelf: 'center',
        marginTop: 50, 
        marginBottom: 20,
    }
})

export default LoginScreen;