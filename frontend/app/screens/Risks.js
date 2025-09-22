import { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';

import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import Taskbar from '../components/Taskbar';

function TopBar({ title = 'Risks', onBack }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.side}>
        <BackButton label="< Back" fallbackRoute="Dashboard" onPress={onBack} />
      </View>
      <Text style={styles.topTitle}>{title}</Text>
      <View style={[styles.side, styles.right]} />
    </View>
  );
}

const SEVERITY_COLORS = {
  Low:   '#4caf50',
  Medium:'#ff9800',
  High:  '#f44336',
  LOW: '#4caf50',
  MEDIUM: '#ff9800',
  HIGH: '#f44336',
  CRITICAL: '#b71c1c',
};

function SeverityBadge({ level }) {
  const bg = SEVERITY_COLORS[level] ?? '#607d8b';
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={styles.badgeText}>{level}</Text>
    </View>
  );
}

function RiskRow({ item }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIconWrap}>
        <MaterialCommunityIcons name="alert" size={20} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{item.title}</Text>
        <Text style={styles.rowSub}>
          {item.asset ?? 'Unknown asset'} · {item.category ?? 'General'}
        </Text>
      </View>
      <SeverityBadge level={item.severity} />
      <MaterialCommunityIcons name="chevron-right" size={24} color="#2b3338" />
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
      <MaterialCommunityIcons name="chevron-right" size={20} color="#2b3338" />
    </TouchableOpacity>
  );
}

export default function Risks() {
  const navigation = useNavigation();


  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('All');
  const [risks, setRisks] = useState([

  ]);
  const [cves, setCves] = useState([]);
  const [cveLoading, setCveLoading] = useState(false);
  const [cveError, setCveError] = useState(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return risks;
    return risks.filter(r => r.severity === filter);
  }, [risks, filter]);

  const empty = useMemo(() => !loading && filtered.length === 0, [loading, filtered]);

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

      // Sort CVEs: known scores first (by urgency), then unknown scores
      const sorted = (result || []).sort((a, b) => {
        const severityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };

        // Check if CVEs have known scores/severity
        const aHasScore = a.base_score != null && a.base_score !== '';
        const bHasScore = b.base_score != null && b.base_score !== '';
        const aHasSeverity = a.base_severity && a.base_severity !== '';
        const bHasSeverity = b.base_severity && b.base_severity !== '';

        const aHasKnownData = aHasScore || aHasSeverity;
        const bHasKnownData = bHasScore || bHasSeverity;

        // Primary sort: CVEs with known data first
        if (aHasKnownData && !bHasKnownData) return -1;
        if (!aHasKnownData && bHasKnownData) return 1;

        // For CVEs with known data, sort by urgency (severity first, then score)
        if (aHasKnownData && bHasKnownData) {
          // Sort by severity level
          const aSev = severityOrder[a.base_severity] || 0;
          const bSev = severityOrder[b.base_severity] || 0;
          if (aSev !== bSev) return bSev - aSev;

          // Sort by CVSS score
          const aScore = parseFloat(a.base_score) || 0;
          const bScore = parseFloat(b.base_score) || 0;
          if (aScore !== bScore) return bScore - aScore;
        }

        // For CVEs without known data or as final tiebreaker, sort by published date (newer first)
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

  const onRefresh = async () => {
    try {
      setLoading(true);

      await new Promise(r => setTimeout(r, 700));
      setRisks(prev => prev);
      loadActiveCVEs();
    } finally {
      setLoading(false);
    }
  };

  const onAdd = () => {

  };

  const onCVEPress = (cve) => {
    navigation.navigate('CVEDetail', { cve });
  };

  useEffect(() => {
    loadActiveCVEs();
  }, []);

  return (
    <Screen style={styles.container}>
      <TopBar title="Risks" onBack={() => navigation.navigate('Dashboard')} />

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.heading}>Risk Register</Text>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn} onPress={onAdd}>
              <MaterialCommunityIcons name="plus-circle-outline" size={20} color="#fff" />
              <Text style={styles.actionText}>Add</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={onRefresh}>
              <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
              <Text style={styles.actionText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        </View>

        
        <View style={styles.filters}>
          {['All', 'Low', 'Medium', 'High'].map(level => {
            const active = filter === level;
            return (
              <TouchableOpacity
                key={level}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setFilter(level)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {level}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {loading && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Loading…</Text>
          </View>
        )}

        {empty && (
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="alert-circle-outline" size={28} color="#2b3338" />
            <Text style={styles.emptyTitle}>No risks found</Text>
            <Text style={styles.emptySub}>Add a risk or run a scan to populate findings.</Text>
          </View>
        )}

        {!empty && !loading && (
          <FlatList
            data={filtered}
            keyExtractor={(it) => it.id}
            renderItem={({ item }) => <RiskRow item={item} />}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            contentContainerStyle={{ paddingVertical: 6 }}
          />
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.heading}>Active CVEs</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={loadActiveCVEs}>
            <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
            <Text style={styles.actionText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {cveLoading && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Loading CVEs…</Text>
          </View>
        )}

        {cveError && (
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="alert-circle-outline" size={28} color="#2b3338" />
            <Text style={styles.emptyTitle}>Error loading CVEs</Text>
            <Text style={styles.emptySub}>{cveError}</Text>
          </View>
        )}

        {cves.length > 0 && !cveLoading && (
          <FlatList
            data={cves.slice(0, 10)}
            keyExtractor={(item, index) => item.id || index.toString()}
            renderItem={({ item }) => <CVERow item={item} onPress={onCVEPress} />}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            contentContainerStyle={{ paddingVertical: 6 }}
          />
        )}

        {cves.length === 0 && !cveLoading && !cveError && (
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="alert-circle-outline" size={28} color="#2b3338" />
            <Text style={styles.emptyTitle}>No active CVEs found</Text>
            <Text style={styles.emptySub}>Scan for vulnerabilities to populate findings.</Text>
          </View>
        )}
      </View>

      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 64, 
    backgroundColor: '#48585fff',
  },

  
  topBar: { flexDirection: 'row', alignItems: 'center', minHeight: 48, marginBottom: 16 },
  side: { width: 100, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  topTitle: { flex: 1, textAlign: 'center', fontSize: 26, fontWeight: 'bold', color: '#fff' },

  
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    padding: 16,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { fontSize: 22, fontWeight: 'bold' },

  
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2b3338',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionText: { color: '#fff', fontWeight: '700' },

  
  filters: { flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 8 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(43,51,56,0.18)',
  },
  chipActive: { backgroundColor: '#2b3338' },
  chipText: { color: '#1d2a33', fontWeight: '700' },
  chipTextActive: { color: '#fff' },

  
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingRight: 8,
  },
  rowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#2b3338',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rowTitle: { fontWeight: '700', fontSize: 16, color: '#1d2a33' },
  rowSub: { fontSize: 12, color: '#283a45', marginTop: 2 },
  sep: { height: 1, backgroundColor: 'rgba(43,51,56,0.2)' },

  
  emptyWrap: { alignItems: 'center', paddingVertical: 18, gap: 6 },
  emptyTitle: { fontWeight: '700', fontSize: 16, color: '#1d2a33' },
  emptySub: { fontSize: 12, color: '#283a45' },
  loadingWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  loadingText: { color: '#1d2a33' },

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
});
