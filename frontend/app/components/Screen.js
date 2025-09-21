import Constants from 'expo-constants';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function Screen({ children, style }) {
    const insets = useSafeAreaInsets();
    return (
    // Insets are replacing depracated safe area view
            <View style={[styles.view, style, {   
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
                marginLeft: insets.left,
                marginRight: insets.right,
                padding: 16, 
            }]}>{children}</View>
    );
}

const styles = StyleSheet.create({
    screen: {
        paddingTop: Constants.statusBarHeight,
        flex: 1
        
    },
    view: {
        flex: 1,
    }
})

export default Screen;