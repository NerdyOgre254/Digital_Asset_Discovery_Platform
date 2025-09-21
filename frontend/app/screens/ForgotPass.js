import {StyleSheet, View, Text, ScrollView, KeyboardAvoidingView, Platform} from 'react-native';
import { useState } from 'react';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import LoginIcon from '../components/LoginIcon';

export default function ForgotPass() {
    const [maidenName, setMaidenName] = useState('');
    const [streetName, setStreetName] = useState('');
    const [friendName, setFriendName] = useState('');

    return (
        <Screen style={styles.container}>
            <BackButton style={styles.back} fallbackRoute="Login" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <LoginIcon title="Reset Password"/>
                    <View style={styles.form}>
                        <Text style={styles.title}>Forgot password?</Text>
                        <Text style={styles.subtitle}>Answer the following security questions to reset your password.</Text>
                        <InputField
                            placeholder="What is your mother's maiden name?"
                            value={maidenName}
                            onChangeText={setMaidenName}
                        />
                        <InputField
                            placeholder="What was the street name of the first house you lived in?"
                            value={streetName}
                            onChangeText={setStreetName}
                        />
                        <InputField
                            placeholder="What was the name of your childhood best friend?"
                            value={friendName}
                            onChangeText={setFriendName}
                        />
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
        backgroundColor: '#f0d4d6ff',
        flex: 1,
    },
    form: {
        alignItems: 'center',
        backgroundColor: '#85b4e9ff',
        borderRadius: 10,
        padding: 20,
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
        width: 350,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        alignItems: 'center',
        flexGrow: 1,
        justifyContent: 'center',
        paddingBottom: 20,
        paddingTop: 20,
    },
    subtitle: {
        marginBottom: 16,
        textAlign: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 6,
        textAlign: 'center',
    },
});
