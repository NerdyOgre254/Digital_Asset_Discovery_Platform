import {
  View,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { Button } from '../@/components/ui/button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import VulnerableDevices from '../components/VulnerableDevices';
import TopBar from '../components/TopBar';
import { Text as UIText } from '../@/components/ui/text';
import { useRisks, useActiveCVEs } from '../hooks/useApi';

const SEVERITY_COLORS = {
  LOW: '#22c55e',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#dc2626',
};

function SeverityBadge({ level }) {
  if (!level) return null;
  const bg = SEVERITY_COLORS[level] ?? '#d1d5db';
  return (
    <View
      className="px-sm py-0.5 rounded-xs ml-sm mr-xs"
      style={{ backgroundColor: bg }}
    >
      <UIText className="text-white text-caption font-semibold">{level}</UIText>
    </View>
  );
}

function CVERow({ item, onPress }) {
  const hasScore = item.base_score != null && item.base_score !== '';
  const hasDate = item.published_date;
  const hasSeverity = item.base_severity && item.base_severity !== '';

  let subText = '';
  if (hasScore) {
    subText += `Score: ${item.base_score}`;
  }
  if (hasDate) {
    if (subText) subText += ' · ';
    subText += `Published: ${new Date(item.published_date).toLocaleDateString()}`;
  }

  return (
    <TouchableOpacity
      className="flex-row items-center py-sm px-xs bg-overlay rounded-xs my-px"
      onPress={() => onPress(item)}
    >
      <View className="w-7 h-7 rounded-xs bg-text-dark items-center justify-center mr-sm">
        <MaterialCommunityIcons name="alert" size={16} color="white" />
      </View>
      <View className="flex-1">
        <UIText className="text-text-dark text-body-small font-semibold">
          {item.id}
        </UIText>
        {subText ? (
          <UIText className="text-text-light text-xs mt-px">{subText}</UIText>
        ) : null}
      </View>
      {hasSeverity && <SeverityBadge level={item.base_severity} />}
      <MaterialCommunityIcons name="chevron-right" size={20} color="#9ca3af" />
    </TouchableOpacity>
  );
}

export default function ShowRisks() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const { data, error, isLoading: loading, mutate: refreshRisks } = useRisks();
  const {
    data: cveData,
    error: cveError,
    isLoading: cveLoading,
    mutate: refreshCVEs,
  } = useActiveCVEs();

  // Sort CVEs by severity, score, and date
  const sortedCVEs = (cveData || []).sort((a, b) => {
    const severityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };

    const aSev = severityOrder[a.base_severity] || 0;
    const bSev = severityOrder[b.base_severity] || 0;
    if (aSev !== bSev) return bSev - aSev;

    const aScore = parseFloat(a.base_score) || 0;
    const bScore = parseFloat(b.base_score) || 0;
    if (aScore !== bScore) return bScore - aScore;

    const aDate = new Date(a.published_date);
    const bDate = new Date(b.published_date);
    return bDate - aDate;
  });

  const refreshAll = () => {
    refreshRisks();
    refreshCVEs();
  };

  const onCVEPress = (cve) => {
    navigation.navigate('CVEDetail', { cve });
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Security Risks"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom:
            Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4) + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-surface rounded-lg p-lg mb-lg">
          <View className="flex-row justify-between items-center mb-md">
            <UIText className="text-title-small font-bold">
              Vulnerability Overview
            </UIText>
            <Button
              variant="ghost"
              size="icon"
              onPress={refreshAll}
              disabled={loading || cveLoading}
            >
              <MaterialCommunityIcons
                name={loading || cveLoading ? 'loading' : 'refresh'}
                size={22}
                color="#6b7280"
              />
            </Button>
          </View>

          {loading && (
            <View className="items-center py-lg">
              <ActivityIndicator size="large" color="#f9fafb" />
            </View>
          )}

          {error && (
            <UIText className="text-status-error text-body my-lg text-center">
              Error: {error.message || error}
            </UIText>
          )}

          {data && !loading && <VulnerableDevices {...data} />}

          {!data && !loading && !error && (
            <UIText className="text-text-secondary text-body italic my-lg text-center">
              No vulnerability data available
            </UIText>
          )}
        </View>

        <View className="bg-surface rounded-lg p-lg mb-lg">
          <View className="flex-row justify-between items-center mb-md">
            <UIText className="text-title-small font-bold">Active CVEs</UIText>
          </View>

          {cveLoading && (
            <View className="items-center py-lg">
              <ActivityIndicator size="large" color="#f9fafb" />
            </View>
          )}

          {cveError && (
            <UIText className="text-status-error text-body my-lg text-center">
              Error: {cveError.message || cveError}
            </UIText>
          )}

          {sortedCVEs.length > 0 && !cveLoading && (
            <View className="gap-px">
              {sortedCVEs.slice(0, 10).map((cve, index) => (
                <CVERow key={cve.id || index} item={cve} onPress={onCVEPress} />
              ))}
            </View>
          )}

          {sortedCVEs.length === 0 && !cveLoading && !cveError && (
            <UIText className="text-text-secondary text-body italic my-lg text-center">
              No active CVEs found
            </UIText>
          )}
        </View>
      </ScrollView>
      <Taskbar />
    </Screen>
  );
}
