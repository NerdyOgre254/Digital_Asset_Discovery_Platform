import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function Screen({ children, className = '' }) {
    const insets = useSafeAreaInsets();

    return (
        <View
            className={`flex-1 p-md ${className}`}
            style={{
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
                paddingLeft: insets.left,
                paddingRight: insets.right,
            }}
        >
            {children}
        </View>
    );
}

export default Screen;