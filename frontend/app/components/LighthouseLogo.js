import {View, Image, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { spacing, borderRadius } from '../theme';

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
            style={{width: size, height: size, borderRadius: borderRadius.md}}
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
        marginBottom: spacing.xl - spacing.xs/2,
        marginTop: spacing.xl - spacing.xs/2,
    },
});