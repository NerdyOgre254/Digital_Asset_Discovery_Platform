import Screen from '../components/Screen';
import { View } from 'react-native';
import Logo from '../components/Logo';
import AppButton from '../components/AppButton';
import { useNavigation } from '@react-navigation/native';
import LighthouseLogo from '../components/LighthouseLogo';

function LoginScreen() {
    const navigation = useNavigation(); 
    return (
        <Screen className="bg-background flex-1 items-center justify-center">
            <LighthouseLogo size={200} gap={0} iconColor="#3b82f6" />
            <Logo />
            <View className="bg-surface rounded-lg p-lg w-full items-center justify-center my-24">
                <AppButton title="Login" onPress={() => navigation.navigate('Login')} size="large"/>
                <AppButton title="First Setup" onPress={() => navigation.navigate('FirstSetup')} size="large" />
            </View>
        </Screen>
    );
}

export default LoginScreen;