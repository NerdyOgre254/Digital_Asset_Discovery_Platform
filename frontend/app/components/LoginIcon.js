import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Platform, View } from "react-native";
import { Text as UIText } from "@/components/ui/text";

export default function LoginIcon({ title }) {
  return (
    <View className="flex-1 justify-center items-center my-xl">
      <MaterialCommunityIcons
        name="account-circle-outline"
        size={140}
        color="#FAF9F6"
      />
      <UIText
        className="text-5xl mt-5 text-white"
        style={{
          fontFamily: Platform.OS === "android" ? "Roboto" : "Avenir",
        }}
      >
        {title}
      </UIText>
    </View>
  );
}
