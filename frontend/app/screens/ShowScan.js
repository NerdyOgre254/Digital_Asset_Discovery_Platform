import { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { useNavigation } from '@react-navigation/native';
import Taskbar from '../components/Taskbar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as SecureStore from "expo-secure-store";
import ShowDevice from '../components/ShowDevice';

function TopBar({ title = 'Scans', onBack, onNotifications, onSettings }) {
  return (
    <View style={styles.topBar}>
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      <Text style={styles.topTitle}>{title}</Text>
      <View style={[styles.side, styles.rightIcons]}>
        <TouchableOpacity onPress={onNotifications} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="bell-outline" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSettings} style={{ marginLeft: 20 }} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <MaterialCommunityIcons name="cog-outline" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ShowScan() {
    const navigation = useNavigation();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    // Function that gets the latest scan result
    const getScan = async () => {
        const BASE_URL = await SecureStore.getItemAsync("app.baseUrl");
        const SCAN_GET_DEVICES = '/access/getdevices';
        const token = await SecureStore.getItemAsync('authToken');

        const res = await fetch(`${BASE_URL}${SCAN_GET_DEVICES}`, {
            method: 'GET',
            headers: { 'Cookie': `auth=${token}` },
            });
        console.log("In getScan function");
        return res.json();
    };

    // Refresh function to update results to latest scan
    const refresh = async () => {
        try {
            setLoading(true);
            const json = await getScan();
            console.log(json);
            setData(json);
            console.log("Here is the data", data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Screen style={styles.container}>
            <TopBar
                title="Scans"
                onBack={() => navigation.goBack()}
                onNotifications={() => console.log('Notifications tapped')}
                onSettings={() => console.log('Settings tapped')}
            />
            <View style={styles.base}>
                <View style={styles.form}>
                    <View style={styles.headerRow}>
                        <Text style={styles.heading}>Scan Results</Text>
                        <TouchableOpacity 
                            title={loading ? 'Loading...' : "Load Scan"} 
                            onPress={refresh} disabled={loading} 
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }
                        }>
                            <MaterialCommunityIcons name="refresh" size={22} />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        style={styles.list}
                        contentContainerStyle={styles.displayDevices}
                        data={data}
                        keyExtractor={device => device.id.toString()}
                        renderItem={({ item }) => (
                            <View>
                                <ShowDevice 
                                    id={item.id}
                                    hostname={item.hostname}
                                    ipfour={item.ipfour}
                                    ipsix={item.ipsix}
                                    mac={item.mac}
                                    firstscanned={item.firstscanned}
                                    lastscanned={item.lastscanned}
                                />
                         </View>
                        )}
                    />
                    {loading && data.length === 0 && (
                        <ActivityIndicator size="large" color='#48585fff' style={styles.spinner}/>
                    )}
                </View>
            </View>
            <Taskbar />
        </Screen>
  );
}

const styles = StyleSheet.create({
    base: { 
        alignItems: 'center', 
        flex: 1,
    },
    container: { 
        backgroundColor: '#48585fff', 
        flex: 1,
        paddingHorizontal: 16, 
        paddingTop: 12 
    },
    displayDevices: {
        paddingbottom: 40,
    },
    form: {
        alignItems: 'center',
        backgroundColor: '#85b4e9ff',
        borderRadius: 10,
        flex: 1,
        gap: 10,
        justifyContent: 'center',
        padding: 20,
        marginBottom: 20,
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
        width: 370,
    },
    heading: { 
        fontSize: 20, 
        fontWeight: 'bold', 
        marginBottom: 10 
    },
    headerRow: {
        alignItems: 'center',
        alignSelf: 'stretch',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    list: {
        flex: 1,
    },
    rightIcons: { 
        justifyContent: 'flex-end' 
    },
    side: { 
        alignItems: 'center', 
        flexDirection: 'row', 
        width: 100 
    },
    spinner: {
        marginTop: 20, 
        alignSelf: 'center',
    },
    topBar: { 
        alignItems: 'center', 
        flexDirection: 'row', 
        marginBottom: 16, 
        minHeight: 48 
    },
    topTitle: { 
        color: '#fff', 
        flex: 1, 
        fontSize: 26, 
        fontWeight: 'bold', 
        textAlign: 'center' 
    },
});
