import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import TopBar from '../components/TopBar';
import Screen from '../components/Screen';
import Taskbar from '../components/Taskbar';
import { colors, spacing, borderRadius, typography, commonStyles } from '../theme';

export default function Map() {
  const navigation = useNavigation();

  return (
    <Screen style={styles.container}>
            <TopBar
              title="Map"
              onBack={() => navigation.goBack()}
              onNotifications={() => {}}
              onSettings={() => {}}
            />

      <View style={styles.card}>
        <Text style={styles.heading}>Network Map</Text>
        <Text style={styles.sub}>
          This page will show a network map of layer 2 and 3 devices.
        </Text>

        <View style={styles.placeholder}>
          <MaterialCommunityIcons name="map" size={42} color={colors.darkBackground} />
          <Text style={styles.placeholderText}>(Map visualisation)</Text>
        </View>
      </View>

      <Taskbar />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    ...commonStyles.card,
    marginLeft: spacing.lg,
    marginRight: spacing.lg,
  },
  container: {
    ...commonStyles.container,
    paddingBottom: 64,
  },
  heading: {
    ...typography.titleMedium,
    marginBottom: spacing.sm + 2,
  },
  placeholder: {
    ...commonStyles.flexCenter,
    borderColor: colors.darkBackground,
    borderRadius: borderRadius.md,
    borderStyle: 'dashed',
    borderWidth: 2,
    gap: spacing.sm,
    height: 220,
  },
  placeholderText: {
    color: colors.darkBackground,
    fontWeight: '700',
  },
  sub: {
    ...typography.body,
    marginBottom: spacing.md,
  },
});
