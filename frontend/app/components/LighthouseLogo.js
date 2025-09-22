import {View, Image, StyleSheet, Pressable } from 'react-native';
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
        <View style={[styles.row,]}>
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
        return <Pressable onPress={onPress} style={styles.wrap}>{content}</Pressable>;
    }
    return <View style={styles.wrap}>{content}</View>
}

const styles = StyleSheet.create({
    row: {
        alignItems: 'center',
        flexDirection: 'row',
    },
    wrap: {
        alignSelf: 'center',
        marginBottom: 30,
        marginTop: 30,
    },
});