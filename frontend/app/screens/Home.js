import { useState } from 'react';
import { ScrollView, View, StyleSheet, Text, TextInput } from "react-native";
import AppButton from "../components/AppButton";
import Screen from "../components/Screen";
import { colors, spacing, borderRadius, typography, commonStyles, shadows } from '../theme';

function Home() {
    const [ipAddress, setIpAddress] = useState('');

    const handleScan = async () => {
        if (!ipAddress.trim()) {
            return;
        }

        try {
            const response = await fetch('http://localhost/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ IPaddress: ipAddress }),
            });

            if (!response.ok) {
                throw new Error('Network request failed');
            }

            await response.json();
        } catch (error) {
            // Handle error silently
        }
    };
    return (
        <Screen style={styles.container}>
            <ScrollView>
                <View style={styles.form}>
                    <Text style={styles.text}>Enter your IP address:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="IP address"
                        value={ipAddress}
                        onChangeText={setIpAddress}
                    />
                    <AppButton title="Scan" onPress={handleScan} />
                </View>
            </ScrollView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.greenLight,
        flex: 1,
        ...commonStyles.flexCenter,
    },
    form: {
        backgroundColor: colors.white,
        padding: spacing.lg,
        marginTop: 100,
        width: 350,
        borderRadius: borderRadius.lg,
        ...shadows.default,
        ...commonStyles.flexCenter,
    },
    input: {
        height: 40,
        width: 300,
        margin: spacing.sm + spacing.xs,
        padding: spacing.sm + 2,
        borderWidth: 1,
        borderRadius: borderRadius.sm,
    },
    text: {
        paddingLeft: spacing.sm + 2,
        ...typography.body,
    }
})

export default Home;