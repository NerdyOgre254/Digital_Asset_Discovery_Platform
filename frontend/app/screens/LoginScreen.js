import Screen from '../components/Screen';
import { View } from 'react-native';
import Logo from '../components/Logo';
import AppButton from '../components/AppButton';
import { useNavigation } from '@react-navigation/native';
import LighthouseLogo from '../components/LighthouseLogo';
import { colors, commonStyles, spacing } from '../theme';

function LoginScreen() {
    const navigation = useNavigation(); 
    return (
        <Screen style={commonStyles.container}>
            <LighthouseLogo size={200} gap={0} iconColor={colors.primary} />
            <Logo />
            <View style={[commonStyles.cardFull, commonStyles.flexCenterFull, { marginVertical: spacing.xl * 4 }]}>
                <AppButton title="Login" onPress={() => navigation.navigate('Login')}/>
                <AppButton title="First Setup" onPress={() => navigation.navigate('FirstSetup')} />
            </View>
        </Screen>
    );
}

export default LoginScreen;