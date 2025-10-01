import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button } from "@/components/ui/button";

import Screen from "../components/Screen";
import BackButton from "../components/BackButton";
import { useDeviceCVEs } from "../hooks/useApi";

const SEVERITY_COLORS = {
  LOW: "#22c55e",
  MEDIUM: "#f59e0b",
  HIGH: "#ef4444",
  CRITICAL: "#dc2626",
};

function SeverityBadge({ level }) {
  const bg = SEVERITY_COLORS[level] ?? "#d1d5db";
  return (
    <View
      className="px-sm py-xs rounded-xs mr-sm"
      style={{ backgroundColor: bg }}
    >
      <Text className="text-white text-caption font-bold">{level}</Text>
    </View>
  );
}

function CVERow({ item, onPress }) {
  return (
    <Button
      className="flex-row items-center bg-overlay p-sm rounded-md h-auto"
      onPress={() => onPress(item)}
      variant="ghost"
    >
      <View className="flex-1 mr-sm">
        <Text className="text-text-dark text-body-small font-bold mb-xs">
          {item.id}
        </Text>
        <Text className="text-text-light text-caption mb-xs" numberOfLines={2}>
          {item.description}
        </Text>
        <Text className="text-text-secondary text-caption">
          Score: {item.base_score}/10
        </Text>
      </View>
      <SeverityBadge level={item.base_severity} />
      <MaterialCommunityIcons name="chevron-right" size={20} color="#9ca3af" />
    </Button>
  );
}

function TopBar({ title, onBack }) {
  return (
    <View className="flex-row items-center min-h-12 mb-4">
      <View className="w-25 flex-row items-center">
        <BackButton label="< Back" onPress={onBack} />
      </View>
      <Text className="text-title-large flex-1 text-center font-bold">
        {title}
      </Text>
      <View className="w-25 flex-row items-center justify-end" />
    </View>
  );
}

export default function DeviceDetails() {
  const navigation = useNavigation();
  const route = useRoute();
  const { device } = route.params;

  const { data: cves, error, isLoading, mutate } = useDeviceCVEs(device.id);

  const handleCVEPress = (cve) => {
    navigation.navigate("CVEDetail", { cve });
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar title="Device Details" onBack={() => navigation.goBack()} />

      <ScrollView className="flex-1">
        <View className="bg-surface rounded-lg m-lg p-lg">
          <View className="flex-row items-center mb-lg">
            <View className="w-16 h-16 rounded-lg bg-text-dark items-center justify-center mr-md">
              <MaterialCommunityIcons name="laptop" size={32} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-text-dark text-title-small font-bold mb-xs">
                {device.hostname || device.name || "Unknown Device"}
              </Text>
              <Text className="text-text-light text-body mb-0.5">
                {device.ipfour || device.ip || "No IP"}
              </Text>
              {device.os && (
                <Text className="text-text-secondary text-body-small">
                  OS: {device.os}
                </Text>
              )}
              {device.vendor && (
                <Text className="text-text-secondary text-body-small">
                  Vendor: {device.vendor}
                </Text>
              )}
            </View>
          </View>

          {device.ports &&
            Array.isArray(device.ports) &&
            device.ports.length > 0 && (
              <View className="mb-lg">
                <Text className="text-text-dark text-body font-bold mb-sm uppercase">
                  Open Ports
                </Text>
                <Text className="text-text-light text-body-small font-mono bg-overlay p-sm rounded-xs">
                  {device.ports.join(", ")}
                </Text>
              </View>
            )}

          <View className="mb-lg">
            <View className="flex-row justify-between items-center mb-sm">
              <Text className="text-text-dark text-body font-bold uppercase">
                Vulnerabilities
              </Text>
              <Button
                onPress={() => mutate()}
                disabled={isLoading}
                variant="ghost"
                size="icon"
              >
                <MaterialCommunityIcons
                  name={isLoading ? "loading" : "refresh"}
                  size={20}
                  color="#374151"
                />
              </Button>
            </View>

            {isLoading && (
              <View className="flex-row items-center justify-center gap-sm py-sm">
                <ActivityIndicator size="small" />
                <Text className="text-text-light text-body-small">
                  Loading CVEs...
                </Text>
              </View>
            )}

            {error && (
              <Text className="text-status-error text-body-small italic">
                {error.message}
              </Text>
            )}

            {!isLoading && !error && (!cves || cves.length === 0) && (
              <Text className="text-text-secondary text-body-small italic">
                No vulnerabilities found
              </Text>
            )}

            {!isLoading && !error && cves && cves.length > 0 && (
              <FlatList
                data={[...cves].sort((a, b) => {
                  const scoreA = a.base_score || 0;
                  const scoreB = b.base_score || 0;
                  if (scoreA === 0 && scoreB === 0) return 0;
                  if (scoreA === 0) return 1;
                  if (scoreB === 0) return -1;
                  return scoreB - scoreA;
                })}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <CVERow item={item} onPress={handleCVEPress} />
                )}
                ItemSeparatorComponent={() => <View className="h-sm" />}
                scrollEnabled={false}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
