import React, { useMemo, useState } from 'react';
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

import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import Taskbar from '../components/Taskbar';

function TopBar({ title = 'Assets', onBack }) {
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

function AssetRow({ item }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIconWrap}>
        <MaterialCommunityIcons name="server" size={20} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{item.name}</Text>
        <Text style={styles.rowSub}>{item.ip ?? '—'}  ·  {item.type}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color="#2b3338" />
    </View>
  );
}

export default function Assets() {
  const navigation = useNavigation();

  
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState([
    
  ]);

  const empty = useMemo(() => !loading && assets.length === 0, [loading, assets]);

  const onRefresh = async () => {
    try {
      setLoading(true);
      
      await new Promise(r => setTimeout(r, 700));
      setAssets(prev => prev); 
    } finally {
      setLoading(false);
    }
  };

  const onAdd = () => {
   
    console.log('Add Asset tapped');
  };

  return (
    <Screen style={styles.container}>
      <TopBar title="Assets" onBack={() => navigation.navigate('Dashboard')} />

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.heading}>Your Assets</Text>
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

        {loading && (
          <View style={styles.loadingWrap}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Loading…</Text>
          </View>
        )}

        {empty && (
          <View style={styles.emptyWrap}>
            <MaterialCommunityIcons name="database-off" size={28} color="#2b3338" />
            <Text style={styles.emptyTitle}>No assets yet</Text>
            <Text style={styles.emptySub}>Add an asset or run a scan to discover devices.</Text>
          </View>
        )}

        {!empty && !loading && (
          <FlatList
            data={assets}
            keyExtractor={(it) => it.id}
            renderItem={({ item }) => <AssetRow item={item} />}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            contentContainerStyle={{ paddingVertical: 6 }}
          />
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

  // Top bar
  topBar: { flexDirection: 'row', alignItems: 'center', minHeight: 48, marginBottom: 16 },
  side: { width: 100, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  topTitle: { flex: 1, textAlign: 'center', fontSize: 26, fontWeight: 'bold', color: '#fff' },

  // Card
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
});
