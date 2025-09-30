import { View, FlatList, ActivityIndicator, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { printToFileAsync } from "expo-print";
import { shareAsync } from "expo-sharing";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import TopBar from "../components/TopBar";
import Screen from "../components/Screen";
import Taskbar from "../components/Taskbar";
import ShowDevice from "../components/ShowDevice";
import { useDevices } from "../hooks/useApi";

export default function Assets() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    data: devices,
    error,
    isLoading,
    mutate: refreshDevices,
  } = useDevices();

  const devicesArray = Array.isArray(devices) ? devices : [];

  const generatePdf = async () => {
    const content = devicesArray
      .map((device) =>
        [
          "<br/>",
          `Device ID: ${device.id}`,
          `Hostname: ${device.hostname}`,
          `IPv4: ${device.ipfour}`,
          `IPv6: ${device.ipsix}`,
          `MAC: ${device.mac}`,
          `First Seen: ${device.firstscanned}`,
          `Last Seen: ${device.lastscanned}`,
          `CVE Count: ${device.cve_count}`,
        ].join("<br/>")
      )
      .join("<br/>");

    const html = `
      <html>
        <head>
          <meta charset="utf-8"/>
          <meta name="viewport" content="width=device-width,initial-scale=1"/>
        </head>
        <h1>ScanHouse</h1>
        <h2>Discovered Devices</h2>
        <body>
          <p>${content}</p>
        </body>
      </html>`;

    const file = await printToFileAsync({ html, base64: false });
    await shareAsync(file.uri);
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Devices"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <View className="flex-1 px-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="font-semibold text-lg">Discovered Devices</Text>
          <View className="flex-row gap-2">
            <Button onPress={generatePdf} size="icon" variant="secondary">
              <MaterialCommunityIcons name="download" size={20} color="white" />
            </Button>
            <Button onPress={refreshDevices}>
              <MaterialCommunityIcons name="refresh" size={20} color="white" />
              <Text className="text-white font-bold ml-2">Refresh</Text>
            </Button>
          </View>
        </View>

        {error && (
          <View className="items-center gap-2 py-4">
            <MaterialCommunityIcons
              name="alert-circle"
              size={28}
              color="#ef4444"
            />
            <Text className="text-status-error text-sm text-center">
              {error.message || error}
            </Text>
          </View>
        )}

        <FlatList
          data={devicesArray}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ShowDevice {...item} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            isLoading ? (
              <ActivityIndicator
                size="large"
                color="#f9fafb"
                className="my-8"
              />
            ) : (
              <Text className="text-muted-foreground italic my-8 text-center">
                No devices found
              </Text>
            )
          }
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: Math.max(
              insets.bottom,
              Platform.OS === "ios" ? 8 : 4
            ),
          }}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </View>

      <Taskbar />
    </Screen>
  );
}
