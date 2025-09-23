import { View, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, spacing, typography, shadows } from '../theme';

const tabs = [
  { name: 'Dashboard', label: 'Dashboard', icon: 'home' },
  { name: 'Assets', label: 'Assets', icon: 'cube-scan' },
  { name: 'Risks', label: 'Risks', icon: 'alert-outline' },
  { name: 'Scans', label: 'Scans', icon: 'radar' },
  { name: 'Map', label: 'Map', icon: 'map' },
];

export default function TaskBar({ active }) {
  const navigation = useNavigation();
  const route = useRoute();

  const currentTab = active || route?.name;

  const navigateToTab = (tabName) => {
    if (tabName !== currentTab) {
      navigation.navigate(tabName);
    }
  };

  return (
    <View style={styles.container}>
      {tabs.map(tab => {
        const isActive = currentTab === tab.name;
        const color = isActive ? colors.taskbarActive : colors.taskbarInactive;

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.button}
            onPress={() => navigateToTab(tab.name)}
          >
            <Icon
              name={tab.icon}
              size={24}
              color={color}
              style={isActive ? styles.activeIcon : styles.icon}
            />
            <Text style={[styles.buttonText, { color }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  activeIcon: {
    marginBottom: 2,
    ...shadows.textShadow,
  },
  button: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    justifyContent: 'center',
  },
  buttonText: {
    ...typography.caption,
  },
  container: {
    alignItems: 'center',
    backgroundColor: colors.taskbarBackground,
    bottom: 0,
    borderTopColor: colors.taskbarBorder,
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 80,
    justifyContent: 'space-around',
    left: 0,
    padding: spacing.xs,
    paddingBottom: Platform.OS === 'ios' ? spacing.sm : spacing.xs,
    position: 'absolute',
    right: 0,
  },
  icon: {
    marginBottom: 2,
  },
});
