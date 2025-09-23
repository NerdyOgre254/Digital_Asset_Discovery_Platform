import { View, Text } from 'react-native';

const VulnerableDevices = ({ vulnerable_devices = 0, total_vulnerabilities = 0, critical_vulns = 0, high_vulns = 0 }) => {
  return (
    <View className="bg-white rounded-lg p-md mb-md shadow-default">
      <Text className="text-body font-bold mb-sm">Vulnerability Summary</Text>
      <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">Vulnerable devices:</Text> {vulnerable_devices}</Text>
      <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">Total vulnerabilities:</Text> {total_vulnerabilities}</Text>
      <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">Critical:</Text> {critical_vulns}</Text>
      <Text className="text-body-small mb-xs"><Text className="text-text-secondary font-semibold">High:</Text> {high_vulns}</Text>
    </View>
  );
};


export default VulnerableDevices;