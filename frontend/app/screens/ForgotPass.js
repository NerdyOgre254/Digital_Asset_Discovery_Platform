import {StyleSheet, View, Text, ScrollView, KeyboardAvoidingView, Platform} from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import LoginIcon from '../components/LoginIcon';

export default function ForgotPass() {
 return (
    <Screen style={styles.container}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <BackButton style={styles.back} fallbackRoute="Login" />
            <ScrollView contentContainerStyle={styles.scrollContent}>
            <LoginIcon title="Reset Password"/>
            <View style={styles.form}>
            <Text style={styles.title}>Forgot password?</Text>
            <Text style={styles.subtitle}>Answer the following security questions to reset your password.</Text>
            <InputField>What is your mothers maiden name?</InputField>
            <InputField>What was the street name of the first house you lived in?</InputField>
            <InputField>What was the name of your childhood best friend?</InputField>
            <AppButton title="Submit" onPress={() => {}} />
            </View>
            </ScrollView>
        </KeyboardAvoidingView>
    </Screen>
 );
}
const styles = StyleSheet.create({
    back: {
        alignSelf: 'flex-start', 
        marginLeft: -10, 
        marginTop: 15 
    },
    container: {
        alignItems: 'center',
        backgroundColor: '#f0d4d6ff', 
        flex: 1, 
        justifyContent: 'center', 
    },
    form: {
        alignItems: 'center',
        backgroundColor: '#85b4e9ff',
        borderRadius: 10,
        justifyContent: 'center',
        padding: 20,
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
        width: 350,
    },
    scrollContent: { 
        alignItems: 'center', 
        flexGrow: 1, 
        justifyContent: 'center', 
        paddingBottom: 20 
    },
    subtitle: {
        marginBottom: 16
    },
    title: {
        fontSize: 20,
        marginBottom: 6,
    },
});
