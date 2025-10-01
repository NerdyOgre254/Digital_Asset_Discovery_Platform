import { View, Platform } from "react-native";
import { Text as UIText } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const tabs = [
  { name: "Dashboard", label: "Dashboard", icon: "home" },
  { name: "Assets", label: "Assets", icon: "cube-scan" },
  { name: "Risks", label: "Risks", icon: "alert-outline" },
  { name: "Scans", label: "Scans", icon: "radar" },
];

export default function TaskBar({ active }) {
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();

  const currentTab = active || route?.name;

  const navigateToTab = (tabName) => {
    if (tabName !== currentTab) {
      navigation.navigate(tabName);
    }
  };

  return (
    <View
      className="absolute bottom-0 left-0 right-0 items-center bg-taskbar-background border-t border-taskbar-border flex-row justify-around px-xs"
      style={{
        paddingBottom: Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 4),
        paddingTop: 12,
        minHeight: 80,
      }}
    >
      {tabs.map((tab) => {
        const isActive = currentTab === tab.name;
        const color = isActive ? "#4F9CFF" : "#E6EEF2";

        return (
          <Button
            key={tab.name}
            className="items-center flex-1 gap-0.5 justify-center h-auto"
            onPress={() => navigateToTab(tab.name)}
            variant="ghost"
          >
            <Icon
              name={tab.icon}
              size={24}
              color={color}
              className={`mb-0.5 ${isActive ? "shadow-text-glow" : ""}`}
            />
            <UIText className="text-xs" style={{ color }} numberOfLines={1}>
              {tab.label}
            </UIText>
          </Button>
        );
      })}
    </View>
  );
}
