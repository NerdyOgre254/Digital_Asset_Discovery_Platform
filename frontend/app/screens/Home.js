import React, { useState } from 'react';
import { ScrollView, View, StyleSheet, Text, TextInput } from "react-native";
import AppButton from "../components/AppButton";
import Screen from "../components/Screen";
import { useNavigation } from '@react-navigation/native';

function Home() {
    const navigation = useNavigation();
    const [ipAddress, setIpAddress] = useState('');

    const handleScan = async () => {
        if (!ipAddress.trim()) {
            console.error("Please enter an IP address");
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

            const result = await response.json();
            console.log("Retrieved from server:", result);
        } catch (error) {
            console.error("Something went wrong:", error);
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
        backgroundColor: '#afd7ad',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    form: {
        backgroundColor: "white",
        padding: 20,
        marginTop: 100,
        width: 350,
        borderRadius: 10,
        shadowColor: "black",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    input: {
        height: 40,
        width: 300,
        margin: 12,
        padding: 10,
        borderWidth: 1,
        borderRadius: 5,
    },
    text: {
        paddingLeft: 10,
        fontSize: 16,
    }
})

export default Home;