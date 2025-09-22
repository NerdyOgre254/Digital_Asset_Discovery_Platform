import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BackButton from './BackButton';

export default function TopBar({ title = 'Screen', onBack, onNotifications, onSettings }) {
  return (
    <View style={styles.topBar}>
      <BackButton label="< Back" fallbackRoute="Home" onPress={onBack} />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.icons}>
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

const styles = StyleSheet.create({
  icons: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: 100,
  },
  title: {
    color: '#fff',
    flex: 1,
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 16,
    minHeight: 48,
    marginLeft: 20,
    marginRight: 10,
  },
});
