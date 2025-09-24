import Screen from '../components/Screen';
import { View } from 'react-native';
import Logo from '../components/Logo';
import { Button } from '../components/ui/button';
import { Text as UIText } from '../components/ui/text';
import { useNavigation } from '@react-navigation/native';
import LighthouseLogo from '../components/LighthouseLogo';

function LoginScreen() {
    const navigation = useNavigation(); 
    return (
        <Screen className="bg-background flex-1 items-center justify-center">
            <LighthouseLogo size={200} gap={0} iconColor="#3b82f6" />
            <Logo />
            <View className="bg-surface rounded-lg p-lg w-full items-center justify-center my-24">
                <Button onPress={() => navigation.navigate('Login')} size="lg">
                    <UIText>Login</UIText>
                </Button>
                <Button onPress={() => navigation.navigate('FirstSetup')} size="lg">
                    <UIText>First Setup</UIText>
                </Button>
            </View>
        </Screen>
    );
}

export default LoginScreen;