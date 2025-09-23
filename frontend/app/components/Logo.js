import { Text } from 'react-native';

function Logo(props) {
    return (
        <Text className="self-center bg-white border border-border-light rounded-sm text-grey-icon text-display-medium mx-lg p-sm" style={props.style}>Scan House</Text>
    );
}

export default Logo;