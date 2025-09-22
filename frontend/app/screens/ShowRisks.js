import { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import VulnerableDevices from '../components/VulnerableDevices';
import TopBar from '../components/TopBar';
import CVEDetail from './CVEDetail';

const SEVERITY_COLORS = {
  LOW: '#4caf50',
  MEDIUM: '#ff9800',
  HIGH: '#f44336',
  CRITICAL: '#b71c1c',
};

function SeverityBadge({ level }) {
  if (!level) return null;
  const bg = SEVERITY_COLORS[level] ?? '#607d8b';
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={styles.badgeText}>{level}</Text>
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
    <TouchableOpacity style={styles.cveRow} onPress={() => onPress(item)}>
      <View style={styles.cveIcon}>
        <MaterialCommunityIcons name="alert" size={16} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cveTitle}>{item.id}</Text>
        {subText ? <Text style={styles.cveSub}>{subText}</Text> : null}
      </View>
      {hasSeverity && <SeverityBadge level={item.base_severity} />}
      <MaterialCommunityIcons name="chevron-right" size={20} color="#666" />
    </TouchableOpacity>
  );
}

function RisksScreen() {
  const navigation = useNavigation();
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
    } catch (error) {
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
    } catch (error) {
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
    <Screen style={styles.container}>
      <TopBar
        title="Security Risks"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Vulnerability Overview</Text>
            <TouchableOpacity
              onPress={refreshAll}
              disabled={loading || cveLoading}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name={loading || cveLoading ? 'loading' : 'refresh'}
                size={22}
                color="#333"
              />
            </TouchableOpacity>
          </View>

          {loading && (
            <ActivityIndicator size="large" color="#48585fff" style={styles.spinner} />
          )}

          {error && (
            <Text style={styles.error}>Error: {error}</Text>
          )}

          {data && !loading && (
            <VulnerableDevices {...data} />
          )}

          {!data && !loading && !error && (
            <Text style={styles.placeholder}>No vulnerability data available</Text>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Active CVEs</Text>
          </View>

          {cveLoading && (
            <ActivityIndicator size="large" color="#48585fff" style={styles.spinner} />
          )}

          {cveError && (
            <Text style={styles.error}>Error: {cveError}</Text>
          )}

          {cves.length > 0 && !cveLoading && (
            <View style={styles.cveList}>
              {cves.slice(0, 10).map((cve, index) => (
                <CVERow key={cve.id || index} item={cve} onPress={onCVEPress} />
              ))}
            </View>
          )}

          {cves.length === 0 && !cveLoading && !cveError && (
            <Text style={styles.placeholder}>No active CVEs found</Text>
          )}
        </View>
      </ScrollView>
      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    maxWidth: 370,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
    width: '100%',
  },
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  content: {
    alignItems: 'center',
    flex: 1,
  },
  error: {
    color: '#d32f2f',
    fontSize: 16,
    marginVertical: 20,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  placeholder: {
    color: '#666',
    fontSize: 16,
    fontStyle: 'italic',
    marginVertical: 20,
    textAlign: 'center',
  },
  spinner: {
    marginVertical: 20,
  },
  title: {
    color: '#333',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cveList: {
    gap: 1,
  },
  cveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 6,
    marginVertical: 1,
  },
  cveIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#2b3338',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  cveTitle: {
    fontWeight: '600',
    fontSize: 14,
    color: '#1d2a33',
  },
  cveSub: {
    fontSize: 11,
    color: '#283a45',
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginLeft: 8,
    marginRight: 4,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 10,
  },
});

const RisksStack = createNativeStackNavigator({
  initialRouteName: "RisksList",
  screenOptions: { headerShown: false },
  screens: {
    RisksList: RisksScreen,
    CVEDetail: CVEDetail,
  },
});

export default function ShowRisks() {
  return <RisksStack.Navigator />;
}
