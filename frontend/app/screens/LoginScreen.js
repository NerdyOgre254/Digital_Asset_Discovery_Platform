import React from 'react';
import Screen from '../components/Screen';
import { StyleSheet, View } from 'react-native';
import Logo from '../components/Logo';
import AppButton from '../components/AppButton';
import { useNavigation } from '@react-navigation/native';
import LighthouseLogo from '../components/LighthouseLogo';

function LoginScreen(props) {
    const navigation = useNavigation(); 
    return (
        <Screen style={styles.screen}>
            <LighthouseLogo size={200} gap={0} iconColor='#eb4d4b' />
            <Logo />
            <View style={styles.box}>
                <AppButton title="Login" onPress={() => navigation.navigate('Login')}/>
                <AppButton title="First Setup" onPress={() => navigation.navigate('FirstSetup')} />
                    <AppButton title="(skip)" onPress={() => navigation.navigate('Dashboard')} />
            </View>
        </Screen>
    );
}
const styles = StyleSheet.create({
    box: {
        alignItems: 'center',
        backgroundColor: '#85b4e9ff',
        borderColor: '#85b4e9ff',
        borderWidth: 1,
        flex: 1,
        justifyContent: 'center',
        marginVertical: 120,
        borderRadius: 5,
        width: '100%',
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
    },
    logo: {
        alignSelf: 'center',
        height: 150,
        marginBottom: 20,
        marginTop: 50, 
        width: 150, 
    },
    screen: {
        backgroundColor:'#f0d4d6ff',
        width: '100%'
    },
})

export default LoginScreen;