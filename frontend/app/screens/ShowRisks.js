import { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import VulnerableDevices from '../components/VulnerableDevices';
import TopBar from '../components/TopBar';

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
    <View className="px-sm py-0.5 rounded-xs ml-sm mr-xs" style={{ backgroundColor: bg }}>
      <Text className="text-white text-caption font-semibold">{level}</Text>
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
    <TouchableOpacity className="flex-row items-center py-sm px-xs bg-overlay rounded-xs my-px" onPress={() => onPress(item)}>
      <View className="w-7 h-7 rounded-xs bg-text-dark items-center justify-center mr-sm">
        <MaterialCommunityIcons name="alert" size={16} color="white" />
      </View>
      <View className="flex-1">
        <Text className="text-text-dark text-body-small font-semibold">{item.id}</Text>
        {subText ? <Text className="text-text-light text-xs mt-px">{subText}</Text> : null}
      </View>
      {hasSeverity && <SeverityBadge level={item.base_severity} />}
      <MaterialCommunityIcons name="chevron-right" size={20} color="#9ca3af" />
    </TouchableOpacity>
  );
}

export default function ShowRisks() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [cves, setCves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cveLoading, setCveLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cveError, setCveError] = useState(null);

  const loadVulnerabilities = async () => {
    setLoading(true);
    setError(null);

    try {
      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setError('Missing authentication or server configuration');
        setLoading(false);
        return;
      }

      const response = await fetch(`${baseUrl}/access/devices/vulnerable`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        setError(`Failed to load vulnerabilities: ${response.status}`);
        setLoading(false);
        return;
      }

      const result = await response.json();
      setData(result);
    } catch {
      setError('Something went wrong while loading vulnerabilities');
    }

    setLoading(false);
  };

  const loadActiveCVEs = async () => {
    setCveLoading(true);
    setCveError(null);

    try {
      const baseUrl = await SecureStore.getItemAsync('app.baseUrl');
      const token = await SecureStore.getItemAsync('authToken');

      if (!baseUrl || !token) {
        setCveError('Missing authentication or server configuration');
        setCveLoading(false);
        return;
      }

      const response = await fetch(`${baseUrl}/access/cves?limit=20`, {
        method: 'GET',
        headers: { Cookie: `auth=${token}` },
      });

      if (!response.ok) {
        setCveError(`Failed to load CVEs: ${response.status}`);
        setCveLoading(false);
        return;
      }

      const result = await response.json();

      // Sort by severity (most severe first), then by score, then by published date
      const sorted = (result || []).sort((a, b) => {
        const severityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };

        // Primary sort: severity level
        const aSev = severityOrder[a.base_severity] || 0;
        const bSev = severityOrder[b.base_severity] || 0;
        if (aSev !== bSev) return bSev - aSev;

        // Secondary sort: CVSS score
        const aScore = parseFloat(a.base_score) || 0;
        const bScore = parseFloat(b.base_score) || 0;
        if (aScore !== bScore) return bScore - aScore;

        // Tertiary sort: published date (newer first)
        const aDate = new Date(a.published_date);
        const bDate = new Date(b.published_date);
        return bDate - aDate;
      });

      setCves(sorted);
    } catch {
      setCveError('Something went wrong while loading CVEs');
    }

    setCveLoading(false);
  };

  const refreshAll = () => {
    loadVulnerabilities();
    loadActiveCVEs();
  };

  const onCVEPress = (cve) => {
    navigation.navigate('CVEDetail', { cve });
  };

  useEffect(() => {
    loadVulnerabilities();
    loadActiveCVEs();
  }, []);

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
          alignItems: 'center',
          paddingBottom: 80 + Math.max(insets.bottom, Platform.OS === 'ios' ? 8 : 4) + 24
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-surface rounded-lg p-lg m-lg w-full items-center">
          <View className="flex-row justify-between items-center mb-md w-full">
            <Text className="text-text text-title-small font-bold">Vulnerability Overview</Text>
            <TouchableOpacity
              onPress={refreshAll}
              disabled={loading || cveLoading}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name={loading || cveLoading ? 'loading' : 'refresh'}
                size={22}
                color="#6b7280"
              />
            </TouchableOpacity>
          </View>

          {loading && (
            <ActivityIndicator size="large" color="#f9fafb" className="my-lg" />
          )}

          {error && (
            <Text className="text-status-error text-body my-lg text-center">Error: {error}</Text>
          )}

          {data && !loading && (
            <VulnerableDevices {...data} />
          )}

          {!data && !loading && !error && (
            <Text className="text-text-secondary text-body italic my-lg text-center">No vulnerability data available</Text>
          )}
        </View>

        <View className="bg-surface rounded-lg p-lg m-lg w-full items-center">
          <View className="flex-row justify-between items-center mb-md w-full">
            <Text className="text-text text-title-small font-bold">Active CVEs</Text>
          </View>

          {cveLoading && (
            <ActivityIndicator size="large" color="#f9fafb" className="my-lg" />
          )}

          {cveError && (
            <Text className="text-status-error text-body my-lg text-center">Error: {cveError}</Text>
          )}

          {cves.length > 0 && !cveLoading && (
            <View className="gap-px w-full">
              {cves.slice(0, 10).map((cve, index) => (
                <CVERow key={cve.id || index} item={cve} onPress={onCVEPress} />
              ))}
            </View>
          )}

          {cves.length === 0 && !cveLoading && !cveError && (
            <Text className="text-text-secondary text-body italic my-lg text-center">No active CVEs found</Text>
          )}
        </View>
      </ScrollView>
      <Taskbar />
    </Screen>
  );
}


