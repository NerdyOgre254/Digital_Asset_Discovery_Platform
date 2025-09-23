import {View, Image, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function LighthouseLogo({
    size = 80,
    gap = 4,
    iconSize,
    iconColor,
    onPress,
}) {
    const iconPx = iconSize ?? Math.round(size * 0.8);

    const content = (
        <View className="items-center flex-row">
            <Image
            source={require('../assets/logo-new.png')}
            style={{width: size, height: size, borderRadius: 8}}
            resizeMode="contain"
            />
            <View style={{width: gap}} />
            <MaterialCommunityIcons
            name="lighthouse-on"
            size={iconPx}
            color={iconColor}
            />
            </View>
    );
    if (onPress) {
        return <Pressable onPress={onPress} className="self-center my-7">{content}</Pressable>;
    }
    return <View className="self-center my-7">{content}</View>
}