import { useMemo, useState } from 'react';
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
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';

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
  const [assets, setAssets] = useState([]);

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
  };

  return (
    <Screen style={styles.container}>
      <TopBar
        title="Assets"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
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
  actions: { 
    flexDirection: 'row', 
    gap: 10 
  },
  actionBtn: {
    alignItems: 'center',
    backgroundColor: '#2b3338',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: { 
    color: '#fff', 
    fontWeight: '700' 
  },
  card: {
    backgroundColor: '#85b4e9ff',
    borderRadius: 10,
    marginLeft: 20,
    marginRight: 20, 
    padding: 16,
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.75,
    shadowRadius: 5,
  },
  cardHead: { 
    alignItems: 'center', 
    flexDirection: 'row', 
    justifyContent: 'space-between' 
  },
  container: {
    backgroundColor: '#48585fff',
    flex: 1,
    paddingBottom: 64,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  emptySub: { 
    color: '#283a45', 
    fontSize: 12, 
  },
  emptyTitle: { 
    color: '#1d2a33', 
    fontSize: 16, 
    fontWeight: '700', 
  },
  emptyWrap: { 
    alignItems: 'center', 
    gap: 6, 
    paddingVertical: 18, 
  },
  heading: { 
    fontSize: 22, 
    fontWeight: 'bold' 
  },
  loadingText: { 
    color: '#1d2a33' 
  },
  loadingWrap: { 
    alignItems: 'center', 
    flexDirection: 'row', 
    gap: 10, 
    paddingVertical: 12 
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingRight: 8,
    paddingVertical: 10,
  },
  rowIconWrap: {
    alignItems: 'center',
    backgroundColor: '#2b3338',
    borderRadius: 8,
    height: 36,
    justifyContent: 'center',
    marginRight: 10,
    width: 36,
  },
  rowSub: { 
    color: '#283a45', 
    fontSize: 12, 
    marginTop: 2 
  },
  rowTitle: { 
    color: '#1d2a33',
    fontSize: 16, 
    fontWeight: '700', 
  },
  sep: { 
    backgroundColor: 'rgba(43,51,56,0.2)', 
    height: 1, 
  },
});
