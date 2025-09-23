import {View, Text, ScrollView, KeyboardAvoidingView, Platform} from 'react-native';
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
        <Screen className="bg-background-light flex-1">
            <BackButton className="self-start ml-lg mt-md" fallbackRoute="Login" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
className="flex-1"
            >
                <ScrollView
                    contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', flex: 1, paddingBottom: 24, paddingTop: 24 }}
                    keyboardShouldPersistTaps="handled"
                >
                    <LoginIcon title="Reset Password"/>
                    <View className="bg-surface rounded-lg p-lg items-center w-87.5">
                        <Text className="text-text text-title-small font-bold mb-xs text-center">Forgot password?</Text>
                        <Text className="text-text text-body mb-md text-center">Answer the following security questions to reset your password.</Text>
                        <InputField
                            placeholder="What is your mother's maiden name?"
                            value={maidenName}
                            onChangeText={setMaidenName}
                            className="w-full mb-2"
                        />
                        <InputField
                            placeholder="What was the street name of the first house you lived in?"
                            value={streetName}
                            onChangeText={setStreetName}
                            className="w-full mb-2"
                        />
                        <InputField
                            placeholder="What was the name of your childhood best friend?"
                            value={friendName}
                            onChangeText={setFriendName}
                            className="w-full mb-2"
                        />
                        <AppButton title="Submit" onPress={() => {}} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </Screen>
    );
}
