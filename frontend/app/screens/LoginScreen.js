import React from 'react';
import Screen from '../components/Screen';
import { StyleSheet, View } from 'react-native';
import Logo from '../components/Logo';
import AppButton from '../components/AppButton';
import { useNavigation } from '@react-navigation/native';
import LighthouseLogo from '../components/LighthouseLogo';

function LoginScreen(props) {
<<<<<<< HEAD
    const navigation = useNavigation(); 
    return (
        <Screen style={styles.screen}>
            <LighthouseLogo size={200} gap={0} iconColor='#eb4d4b' />
            <Logo />
            <View style={styles.box}>
                <AppButton title="Login" onPress={() => navigation.navigate('Login')}/>
                <AppButton title="Register" onPress={() => navigation.navigate('Register')} />
            </View>
        </Screen>
    );
=======
  const navigation = useNavigation();

  return (
    <Screen style={styles.screen}>
      <LighthouseLogo size={200} gap={0} iconColor="#df260dff" />
      <Logo />
      <View style={styles.box}>
        <AppButton title="Login" onPress={() => navigation.navigate("Login")} />
        <AppButton
          title="First Setup"
          onPress={() => navigation.navigate("FirstSetup")}
        />
      </View>
    </Screen>
  );
>>>>>>> f087d226 (Cleaned up naming)
}
const styles = StyleSheet.create({
    box: {
        alignItems: 'center',
        backgroundColor: '#85b4e9ff',
        borderColor: '#3b3636',
        borderWidth: 1,
        flex: 1,
        justifyContent: 'center',
        marginVertical: 150,
        paddingVertical: 50,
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
        flex: 1,
    },
})

export default LoginScreen;