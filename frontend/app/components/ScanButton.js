import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { cn } from "@/lib/utils";

export default function ScanButton({
  fallbackRoute = "Home",
  style,
  textStyle,
  onPress,
  title = "Scan",
  disabled = false,
}) {
  const navigation = useNavigation();

  const handlePress = () => {
    if (onPress) return onPress();
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate(fallbackRoute);
  };

  return (
    <Button
      onPress={handlePress}
      variant="default"
      disabled={disabled}
      className={cn(
        "items-center bg-primary rounded-sm flex-row mt-sm w-32",
        disabled && "opacity-50",
        style
      )}
      style={style}
    >
      <MaterialCommunityIcons
        name="access-point-network"
        size={24}
        color={disabled ? "#ccc" : "white"}
      />
      <Text
        className={cn("text-white text-xl font-bold pl-md", textStyle)}
        style={textStyle}
      >
        {title}
      </Text>
    </Button>
  );
}
