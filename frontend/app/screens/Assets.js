import { useState, useMemo } from "react";
import { View, FlatList, ActivityIndicator, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { printToFileAsync } from "expo-print";
import { shareAsync } from "expo-sharing";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TopBar from "../components/TopBar";
import Screen from "../components/Screen";
import Taskbar from "../components/Taskbar";
import ShowDevice from "../components/ShowDevice";
import { useDevices } from "../hooks/useApi";

export default function Assets() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [selectedNetwork, setSelectedNetwork] = useState("all");
  const {
    data: devices,
    error,
    isLoading,
    mutate: refreshDevices,
  } = useDevices();

  const devicesArray = useMemo(
    () => (Array.isArray(devices) ? devices : []),
    [devices]
  );

  // Extract unique network names
  const networkNames = useMemo(() => {
    const names = new Set();
    devicesArray.forEach((device) => {
      if (device.network_name) {
        names.add(device.network_name);
      }
    });
    return Array.from(names).sort();
  }, [devicesArray]);

  // Filter devices by selected network
  const filteredDevices = useMemo(() => {
    if (selectedNetwork === "all") {
      return devicesArray;
    }
    return devicesArray.filter(
      (device) => device.network_name === selectedNetwork
    );
  }, [devicesArray, selectedNetwork]);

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

        {networkNames.length > 0 && (
          <View className="mb-4">
            <Text className="text-sm text-muted-foreground mb-2">
              Filter by Network
            </Text>
            <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All Networks" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem label="All Networks" value="all">
                    All Networks
                  </SelectItem>
                  {networkNames.map((network) => (
                    <SelectItem key={network} label={network} value={network}>
                      {network}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </View>
        )}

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
          data={filteredDevices}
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
