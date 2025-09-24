import { View } from 'react-native';
import { Text as UIText } from '../@/components/ui/text';

const VulnerableDevices = ({
  vulnerable_devices = 0,
  total_vulnerabilities = 0,
  critical_vulns = 0,
  high_vulns = 0,
}) => {
  return (
    <View className="bg-white rounded-lg p-md mb-md shadow-default">
      <UIText className="text-body font-bold mb-sm">
        Vulnerability Summary
      </UIText>
      <UIText className="text-body-small mb-xs">
        <UIText className="text-text-secondary font-semibold">
          Vulnerable devices:
        </UIText>{' '}
        {vulnerable_devices}
      </UIText>
      <UIText className="text-body-small mb-xs">
        <UIText className="text-text-secondary font-semibold">
          Total vulnerabilities:
        </UIText>{' '}
        {total_vulnerabilities}
      </UIText>
      <UIText className="text-body-small mb-xs">
        <UIText className="text-text-secondary font-semibold">Critical:</UIText>{' '}
        {critical_vulns}
      </UIText>
      <UIText className="text-body-small mb-xs">
        <UIText className="text-text-secondary font-semibold">High:</UIText>{' '}
        {high_vulns}
      </UIText>
    </View>
  );
};

export default VulnerableDevices;
