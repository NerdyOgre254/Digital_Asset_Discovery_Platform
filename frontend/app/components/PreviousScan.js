import { View } from 'react-native';
import { Text as UIText } from '../@/components/ui/text';

export default function PreviousScan({ title, subtitle, status, style }) {
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return '#4caf50';
      case 'in_progress':
        return '#ff9800';
      case 'failed':
        return '#f44336';
      default:
        return '#666';
    }
  };

  return (
    <View
      className="bg-white rounded-lg flex-row items-center px-md py-md mb-sm shadow-default"
      style={[{ shadowOpacity: 0.1, elevation: 3 }, style]}
    >
      <View className="flex-1">
        <View className="flex-row justify-between items-center mb-xs">
          <UIText className="text-body font-semibold text-text-dark flex-1">
            {title}
          </UIText>
          {status && (
            <View
              className="px-sm py-xs rounded-lg ml-sm"
              style={{ backgroundColor: getStatusColor(status) }}
            >
              <UIText className="text-caption-small font-semibold text-white">
                {status.toUpperCase()}
              </UIText>
            </View>
          )}
        </View>
        {!!subtitle && (
          <UIText className="text-caption-medium leading-[18px] text-text-secondary">
            {subtitle}
          </UIText>
        )}
      </View>
    </View>
  );
}
