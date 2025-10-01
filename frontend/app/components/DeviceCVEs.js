import { View, FlatList, ActivityIndicator } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text as UIText } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

const CVEItem = ({ cve }) => {
  const getSeverityFromScore = (score) => {
    if (!score || score === 0) return null;
    if (score >= 9.0) return "CRITICAL";
    if (score >= 7.0) return "HIGH";
    if (score >= 4.0) return "MEDIUM";
    return "LOW";
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case "CRITICAL":
        return "#d32f2f";
      case "HIGH":
        return "#f57c00";
      case "MEDIUM":
        return "#fbc02d";
      case "LOW":
        return "#388e3c";
      default:
        return "#666";
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString();
  };

  const formatScore = (score) => {
    if (!score || score === 0) return "N/A";
    return parseFloat(score).toFixed(1);
  };

  return (
    <Card className="gap-3 w-full">
      <CardHeader className="pb-0">
        <View className="flex-row justify-between items-center">
          <CardTitle className="flex-1">{cve.cve_id}</CardTitle>
          {(() => {
            const severity =
              getSeverityFromScore(cve.base_score) || cve.base_severity;
            return severity ? (
              <View
                className="px-sm py-xs rounded-xl"
                style={{ backgroundColor: getSeverityColor(severity) }}
              >
                <UIText className="text-caption text-white font-semibold">
                  {severity}
                </UIText>
              </View>
            ) : null;
          })()}
        </View>
      </CardHeader>

      <CardContent className="gap-3 pt-0">
        <CardDescription numberOfLines={3}>
          {cve.description || "No description available"}
        </CardDescription>

        <View className="gap-xs">
          <View className="flex-row">
            <UIText className="text-caption font-semibold text-muted-foreground w-20">
              Score:
            </UIText>
            <UIText className="text-caption flex-1">
              {formatScore(cve.base_score)}
            </UIText>
          </View>
          {cve.matched_cpe && (
            <View className="flex-row">
              <UIText className="text-caption font-semibold text-muted-foreground w-20">
                CPE:
              </UIText>
              <UIText className="text-caption flex-1" numberOfLines={1}>
                {cve.matched_cpe}
              </UIText>
            </View>
          )}
          <View className="flex-row">
            <UIText className="text-caption font-semibold text-muted-foreground w-20">
              Published:
            </UIText>
            <UIText className="text-caption flex-1">
              {formatDate(cve.published_date)}
            </UIText>
          </View>
        </View>
      </CardContent>
    </Card>
  );
};

const DeviceCVEs = ({
  deviceName,
  cves,
  loading,
  error,
  onRefresh,
  onClose,
}) => {
  if (loading) {
    return (
      <View className="flex-1 justify-center items-center p-10">
        <ActivityIndicator size="large" color="#48585fff" />
        <UIText className="mt-3 text-body text-text-secondary">
          Loading CVEs...
        </UIText>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center p-10">
        <MaterialCommunityIcons name="alert-circle" size={48} color="#d32f2f" />
        <UIText className="text-body text-status-error text-center my-md">
          {error}
        </UIText>
        <Button className="bg-background" onPress={onRefresh}>
          <UIText className="text-button text-white">Retry</UIText>
        </Button>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-lg max-h-4/5 min-h-[300px]">
      <View className="flex-row justify-between items-center p-md border-b border-grey-light">
        <View className="flex-row items-center flex-1">
          <MaterialCommunityIcons
            name="shield-alert"
            size={24}
            color="#d32f2f"
          />
          <UIText className="text-body-large font-bold ml-sm">
            CVEs for {deviceName}
          </UIText>
        </View>
        <Button variant="ghost" size="icon" onPress={onClose} className="p-xs">
          <MaterialCommunityIcons name="close" size={24} color="#666" />
        </Button>
      </View>

      {cves && cves.length > 0 ? (
        <FlatList
          data={[...cves].sort((a, b) => {
            const scoreA = a.base_score || 0;
            const scoreB = b.base_score || 0;
            if (scoreA === 0 && scoreB === 0) return 0;
            if (scoreA === 0) return 1;
            if (scoreB === 0) return -1;
            return scoreB - scoreA;
          })}
          keyExtractor={(item) => `${item.device_id}-${item.cve_id}`}
          renderItem={({ item }) => <CVEItem cve={item} />}
          ItemSeparatorComponent={() => <View className="h-3" />}
          contentContainerStyle={{ padding: 16 }}
        />
      ) : (
        <View className="flex-1 justify-center items-center p-10">
          <MaterialCommunityIcons
            name="shield-check"
            size={48}
            color="#388e3c"
          />
          <UIText className="text-body-large font-bold mt-md">
            No CVEs Found
          </UIText>
          <UIText className="text-body-small text-text-secondary text-center mt-sm">
            This device has no known vulnerabilities
          </UIText>
        </View>
      )}
    </View>
  );
};

export default DeviceCVEs;
