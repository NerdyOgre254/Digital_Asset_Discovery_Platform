import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button } from "@/components/ui/button";

import Screen from "../components/Screen";
import BackButton from "../components/BackButton";
import { useAffectedDevices } from "../hooks/useApi";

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
      className="px-sm py-xs rounded-xs ml-sm"
      style={{ backgroundColor: bg }}
    >
      <Text className="text-white text-caption font-medium">{level}</Text>
    </View>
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

export default function CVEDetail() {
  const navigation = useNavigation();
  const route = useRoute();
  const { cve } = route.params;

  const {
    data: affectedDevices,
    error,
    isLoading: loading,
    mutate: refreshDevices,
  } = useAffectedDevices(cve.id);
  const devicesArray = Array.isArray(affectedDevices) ? affectedDevices : [];

  return (
    <Screen className="bg-background flex-1">
      <TopBar title="CVE Details" onBack={() => navigation.goBack()} />

      <ScrollView className="flex-1">
        <View className="bg-surface rounded-lg m-lg p-lg">
          <View className="flex-row justify-between items-center mb-lg">
            <Text className="text-text-dark text-title font-bold flex-1">
              {cve.id}
            </Text>
            <SeverityBadge level={cve.base_severity} />
          </View>

          <View className="items-center mb-lg py-md bg-overlay rounded-md">
            <Text className="text-text-dark text-body font-bold mb-sm uppercase">
              CVSS Score
            </Text>
            <Text className="text-text-dark text-4xl font-bold">
              {cve.base_score}/10
            </Text>
          </View>

          <View className="mb-lg">
            <Text className="text-text-dark text-body font-bold mb-sm uppercase">
              Description
            </Text>
            <Text className="text-text-light text-body-small leading-5">
              {cve.description}
            </Text>
          </View>

          {cve.vector_string && (
            <View className="mb-lg">
              <Text className="text-text-dark text-body font-bold mb-sm uppercase">
                Attack Vector
              </Text>
              <Text className="text-text-light text-caption font-mono bg-overlay p-sm rounded-xs">
                {cve.vector_string}
              </Text>
            </View>
          )}

          <View className="mb-lg">
            <Text className="text-text-dark text-body font-bold mb-sm uppercase">
              Timeline
            </Text>
            <Text className="text-text-light text-body-small mb-xs">
              Published: {new Date(cve.published_date).toLocaleDateString()}
            </Text>
            <Text className="text-text-light text-body-small mb-xs">
              Modified: {new Date(cve.modified_date).toLocaleDateString()}
            </Text>
          </View>

          <View className="mb-lg">
            <View className="flex-row justify-between items-center mb-sm">
              <Text className="text-text-dark text-body font-bold uppercase">
                Affected Devices
              </Text>
              <Button
                onPress={refreshDevices}
                disabled={loading}
                variant="ghost"
                size="icon"
              >
                <MaterialCommunityIcons
                  name={loading ? "loading" : "refresh"}
                  size={20}
                  color="#374151"
                />
              </Button>
            </View>

            {loading && (
              <View className="flex-row items-center justify-center gap-sm py-sm">
                <ActivityIndicator size="small" />
                <Text className="text-text-light text-body-small">
                  Loading devices...
                </Text>
              </View>
            )}

            {error && (
              <Text className="text-status-error text-body-small italic">
                {error.message || error}
              </Text>
            )}

            {!loading && !error && devicesArray.length === 0 && (
              <Text className="text-text-secondary text-body-small italic">
                No affected devices found
              </Text>
            )}

            {!loading && !error && devicesArray.length > 0 && (
              <View className="gap-sm">
                {devicesArray.map((device, index) => (
                  <View
                    key={index}
                    className="flex-row items-center bg-overlay p-sm rounded-md"
                  >
                    <View className="w-xl h-xl rounded-xs bg-text-dark items-center justify-center mr-sm">
                      <MaterialCommunityIcons
                        name="laptop"
                        size={16}
                        color="white"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-text-dark text-body-small font-semibold">
                        {device.hostname || "Unknown"}
                      </Text>
                      <Text className="text-text-light text-caption mt-0.5">
                        {device.ipfour}
                      </Text>
                      <Text className="text-text-secondary text-caption mt-0.5">
                        CPE: {device.matched_cpe}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}
