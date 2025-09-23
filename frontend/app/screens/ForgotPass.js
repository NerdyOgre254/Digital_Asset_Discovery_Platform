import {StyleSheet, View, Text, ScrollView, KeyboardAvoidingView, Platform} from 'react-native';
import { useState } from 'react';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import AppButton from '../components/AppButton';
import InputField from '../components/InputField';
import LoginIcon from '../components/LoginIcon';
import { colors, spacing, typography, commonStyles } from '../theme';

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
        marginLeft: spacing.lg,
        marginTop: spacing.md - 1
    },
    container: {
        backgroundColor: colors.backgroundLight,
        flex: 1,
    },
    form: {
        ...commonStyles.card,
        width: 350,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        ...commonStyles.flexCenterFull,
        paddingBottom: spacing.lg,
        paddingTop: spacing.lg,
    },
    subtitle: {
        ...typography.body,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
    title: {
        ...typography.titleSmall,
        marginBottom: spacing.xs + 2,
        textAlign: 'center',
    },
});
