import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '../theme';

function Screen({ children, style }) {
    const insets = useSafeAreaInsets();

    return (
        <View style={[
            styles.view,
            style,
            {
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
                paddingLeft: insets.left,
                paddingRight: insets.right,
                padding: spacing.md,
            }
        ]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    view: {
        flex: 1,
    }
})

export default Screen;