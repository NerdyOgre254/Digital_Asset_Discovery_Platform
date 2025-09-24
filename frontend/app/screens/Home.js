import { useState } from 'react';
import { ScrollView, Text } from "react-native";
import { Button } from "../components/ui/button";
import { Text as UIText } from "../components/ui/text";
import Screen from "../components/Screen";
import { Input } from "../components/ui/input";
import { Card, CardContent } from "../components/ui/card";

function Home() {
    const [ipAddress, setIpAddress] = useState('');

    const handleScan = async () => {
        if (!ipAddress.trim()) {
            return;
        }
        // TODO: Implement scan functionality
    };
    return (
        <Screen className="bg-accent-green-light items-center justify-center">
            <ScrollView>
                <Card className="mt-25 w-87.5">
                    <CardContent>
                    <Text className="pl-2.5 text-body text-text mb-2">Enter your IP address:</Text>
                    <Input
                        placeholder="IP address"
                        value={ipAddress}
                        onChangeText={setIpAddress}
                        className="w-full"
                    />
                    <Button size="lg" onPress={handleScan}>
                        <UIText>Scan</UIText>
                    </Button>
                    </CardContent>
                </Card>
            </ScrollView>
        </Screen>
    );
}

export default Home;