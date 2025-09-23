import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const CVEItem = ({ cve }) => {
  const getSeverityColor = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL': return '#d32f2f';
      case 'HIGH': return '#f57c00';
      case 'MEDIUM': return '#fbc02d';
      case 'LOW': return '#388e3c';
      default: return '#666';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString();
  };

  const formatScore = (score) => {
    if (!score || score === 'NaN') return 'N/A';
    return parseFloat(score).toFixed(1);
  };

  return (
    <View className="bg-grey-very-light p-3 rounded-md border-l-4 border-background">
      <View className="flex-row justify-between items-center mb-sm">
        <Text className="text-body font-bold flex-1">{cve.cve_id}</Text>
        {cve.base_severity && (
          <View className="px-sm py-xs rounded-xl" style={{ backgroundColor: getSeverityColor(cve.base_severity) }}>
            <Text className="text-caption text-white">{cve.base_severity}</Text>
          </View>
        )}
      </View>

      <Text className="text-body-small text-text-secondary mb-sm leading-5" numberOfLines={3}>
        {cve.description || 'No description available'}
      </Text>

      <View className="border-t border-grey-light pt-sm">
        <View className="flex-row mb-xs">
          <Text className="text-caption font-semibold text-grey-light w-20">Score:</Text>
          <Text className="text-caption text-text-light flex-1">{formatScore(cve.base_score)}</Text>
        </View>
        {cve.matched_cpe && (
          <View className="flex-row mb-xs">
            <Text className="text-caption font-semibold text-grey-light w-20">CPE:</Text>
            <Text className="text-caption text-text-light flex-1" numberOfLines={1}>{cve.matched_cpe}</Text>
          </View>
        )}
        <View className="flex-row mb-xs">
          <Text className="text-caption font-semibold text-grey-light w-20">Published:</Text>
          <Text className="text-caption text-text-light flex-1">{formatDate(cve.published_date)}</Text>
        </View>
      </View>
    </View>
  );
};

const DeviceCVEs = ({ deviceName, cves, loading, error, onRefresh, onClose }) => {
  if (loading) {
    return (
      <View className="flex-1 justify-center items-center p-10">
        <ActivityIndicator size="large" color="#48585fff" />
        <Text className="mt-3 text-body text-text-secondary">Loading CVEs...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center p-10">
        <MaterialCommunityIcons name="alert-circle" size={48} color="#d32f2f" />
        <Text className="text-body text-status-error text-center my-md">{error}</Text>
        <TouchableOpacity className="bg-background px-5 py-3 rounded" onPress={onRefresh}>
          <Text className="text-button text-white">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-lg max-h-4/5 min-h-[300px]">
      <View className="flex-row justify-between items-center p-md border-b border-grey-light">
        <View className="flex-row items-center flex-1">
          <MaterialCommunityIcons name="shield-alert" size={24} color="#d32f2f" />
          <Text className="text-body-large font-bold ml-sm">CVEs for {deviceName}</Text>
        </View>
        <TouchableOpacity onPress={onClose} className="p-xs">
          <MaterialCommunityIcons name="close" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {cves && cves.length > 0 ? (
        <FlatList
          data={cves}
          keyExtractor={(item) => `${item.device_id}-${item.cve_id}`}
          renderItem={({ item }) => <CVEItem cve={item} />}
          ItemSeparatorComponent={() => <View className="h-3" />}
          contentContainerStyle={{ padding: 16 }}
        />
      ) : (
        <View className="flex-1 justify-center items-center p-10">
          <MaterialCommunityIcons name="shield-check" size={48} color="#388e3c" />
          <Text className="text-body-large font-bold mt-md">No CVEs Found</Text>
          <Text className="text-body-small text-text-secondary text-center mt-sm">This device has no known vulnerabilities</Text>
        </View>
      )}
    </View>
  );
};


export default DeviceCVEs;