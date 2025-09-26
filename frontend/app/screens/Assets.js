import { View, FlatList, ActivityIndicator, Platform } from 'react-native';
import { Button } from '../@/components/ui/button';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import ShowDevice from '../components/ShowDevice';
import { Text as UIText } from '../@/components/ui/text';
import { useDevices } from '../hooks/useApi';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

export default function Assets() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {
    data: devices,
    error,
    isLoading: loading,
    mutate: refreshDevices,
  } = useDevices();

  const devicesArray = Array.isArray(devices) ? devices : [];

  // Makes a <p> element for each device in the array
  function makeHtml(devicesArray) {
    const content = devicesArray
      .map((item) => {
        // Adds a break before and after each device
        return [
          '<br/> ',
          `Device ID: ${item.id}`,
          `Hostname: ${item.hostname}`,
          `IPv4: ${item.ipfour}`,
          `IPv6: ${item.ipsix}`,
          `MAC: ${item.mac}`,
          `First Seen: ${item.firstscanned}`,
          `Last Seen: ${item.lastscanned}`,
          `CVE Count: ${item.cve_count}`,
        ].join('<br/> ');
      })
      .join(' <br/> ');

    return `
      <html>
        <head>
          <meta charset="utf-8"/>
          <meta name="viewport" content="width=device-width,initial-scale=1"/>
        </head>
        <h1>ScanHouse</h1>
        <h2>Discovered Devices</h2>
        <body>
          <p>${content}</p>
        </body>
      </html>`;
  }

  // Takes in the array of devices, passes it to make html file
  const generatePdf = async (devicesArray) => {
    const html = makeHtml(devicesArray);
    const file = await printToFileAsync({
      html,
      base64: false,
    });

    // Opens the platforms share sheet to allow the user to pick where to send the file
    // file.uri is local path of html
    await shareAsync(file.uri);
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Devices"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
      />
      <View className="bg-surface rounded-lg mx-lg flex-1 p-lg mr-4 ml-4">
        <View className="flex-row justify-between items-center mb-lg">
          <UIText className="font-semibold text-lg mr-3">
            Discovered Devices
          </UIText>
          <Button
            onPress={() => generatePdf(devicesArray)}
            className="bg-background rounded-md px-md py-sm flex-row items-center gap-xs ml-xs"
          >
            <MaterialCommunityIcons name="download" size={20} color="white" />
          </Button>
          <Button
            className="bg-primary rounded-md px-md py-sm flex-row items-center gap-xs ml-xs"
            onPress={refreshDevices}
          >
            <MaterialCommunityIcons name="refresh" size={20} color="white" />
            <UIText
              style={{ color: 'white' }}
              className="text-button font-bold"
            >
              Refresh
            </UIText>
          </Button>
        </View>

        {error && (
          <View className="items-center gap-xs py-lg">
            <MaterialCommunityIcons
              name="alert-circle"
              size={28}
              color="#ef4444"
            />
            <UIText className="text-status-error text-sm text-center">
              {error.message || error}
            </UIText>
          </View>
        )}

        <FlatList
          data={devicesArray}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <ShowDevice {...item} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator
                size="large"
                color="#f9fafb"
                className="my-lg"
              />
            ) : (
              <UIText className="text-text-secondary text-body italic my-lg text-center">
                No devices found
              </UIText>
            )
          }
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: Math.max(
              insets.bottom,
              Platform.OS === 'ios' ? 8 : 4
            ),
          }}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </View>
      <Taskbar />
    </Screen>
  );
}
