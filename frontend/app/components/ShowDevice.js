import { useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import DeviceCVEModal from "./DeviceCVEModal";

const ShowDevice = ({
  id,
  hostname,
  ipfour,
  ipsix,
  mac,
  os,
  vendor,
  network_name,
  firstscanned,
  lastscanned,
  cve_count = 0,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString();
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <Card className="mb-md">
          <CardHeader className="flex-row justify-between items-center">
            <View className="flex-1">
              <CardTitle>Device #{id}</CardTitle>
              {network_name && (
                <View className="flex-row items-center gap-1 mt-1">
                  <MaterialCommunityIcons
                    name="network"
                    size={14}
                    color="#48585fff"
                  />
                  <Text className="text-xs text-muted-foreground">
                    {network_name}
                  </Text>
                </View>
              )}
            </View>
            <View
              className={`flex-row items-center gap-xs ${cve_count > 0 ? "bg-overlay p-xs rounded-sm" : ""}`}
            >
              <MaterialCommunityIcons
                name={cve_count > 0 ? "shield-alert" : "shield-search"}
                size={20}
                color={cve_count > 0 ? "#d32f2f" : "#48585fff"}
              />
              <Text
                className={`text-sm ${cve_count > 0 ? "text-status-error font-semibold" : "text-muted-foreground"}`}
              >
                {cve_count > 0 ? `${cve_count} CVEs` : "View CVEs"}
              </Text>
            </View>
          </CardHeader>

          <CardContent className="gap-1">
            {hostname && (
              <Text className="text-sm">
                <Text className="text-muted-foreground font-semibold">
                  Hostname:{" "}
                </Text>
                {hostname}
              </Text>
            )}
            {ipfour && (
              <Text className="text-sm">
                <Text className="text-muted-foreground font-semibold">
                  IPv4:{" "}
                </Text>
                {ipfour}
              </Text>
            )}
            {ipsix && (
              <Text className="text-sm">
                <Text className="text-muted-foreground font-semibold">
                  IPv6:{" "}
                </Text>
                {ipsix}
              </Text>
            )}
            {mac && (
              <Text className="text-sm">
                <Text className="text-muted-foreground font-semibold">
                  MAC:{" "}
                </Text>
                {mac}
              </Text>
            )}
            {os && (
              <Text className="text-sm">
                <Text className="text-muted-foreground font-semibold">
                  OS:{" "}
                </Text>
                {os}
              </Text>
            )}
            {vendor && (
              <Text className="text-sm">
                <Text className="text-muted-foreground font-semibold">
                  Vendor:{" "}
                </Text>
                {vendor}
              </Text>
            )}
            <Text className="text-sm">
              <Text className="text-muted-foreground font-semibold">
                First seen:{" "}
              </Text>
              {formatDate(firstscanned)}
            </Text>
            <Text className="text-sm">
              <Text className="text-muted-foreground font-semibold">
                Last seen:{" "}
              </Text>
              {formatDate(lastscanned)}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>

      <DeviceCVEModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        device={{
          id,
          hostname,
          ipfour,
          ipsix,
          mac,
          os,
          vendor,
          firstscanned,
          lastscanned,
          cve_count,
        }}
      />
    </>
  );
};

export default ShowDevice;
