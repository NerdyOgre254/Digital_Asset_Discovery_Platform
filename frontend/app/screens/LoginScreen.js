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
        <Screen className="bg-background flex-1 items-center justify-center px-lg">
            <View className="flex-1 items-center justify-center">
                <LighthouseLogo size={180} gap={0} iconColor="#3b82f6" />
                <Logo />
            </View>

            <View className="bg-surface rounded-xl p-xl w-full max-w-sm items-center justify-center mb-xl shadow-lg">
                <View className="w-full gap-md">
                    <Button
                        onPress={() => navigation.navigate('Login')}
                        size="lg"
                        className="w-full h-14 rounded-xl"
                        variant="destructive"
                    >
                        <UIText className="text-body-large font-medium text-white">Login</UIText>
                    </Button>
                    <Button
                        onPress={() => navigation.navigate('FirstSetup')}
                        size="lg"
                        className="w-full h-14 rounded-xl"
                        variant="destructive"
                    >
                        <UIText className="text-body-large font-medium text-white">First Setup</UIText>
                    </Button>
                </View>
            </View>
        </Screen>
    );
}

export default LoginScreen;