import { useState } from 'react';
import { ScrollView, Text } from "react-native";
import AppButton from "../components/AppButton";
import Screen from "../components/Screen";
import InputField from "../components/InputField";
import Card from "../components/Card";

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
        } catch {
            // Handle error silently
        }
    };
    return (
        <Screen className="bg-accent-green-light items-center justify-center">
            <ScrollView>
                <Card className="mt-25 w-87.5">
                    <Text className="pl-2.5 text-body text-text">Enter your IP address:</Text>
                    <InputField
                        placeholder="IP address"
                        value={ipAddress}
                        onChangeText={setIpAddress}
                        className="h-10 w-75 mt-3 p-2.5"
                    />
                    <AppButton title="Scan" onPress={handleScan} />
                </Card>
            </ScrollView>
        </Screen>
    );
}

export default Home;