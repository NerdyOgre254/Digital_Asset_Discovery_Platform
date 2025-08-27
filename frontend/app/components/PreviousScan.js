import { StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

function PreviousScan({title, onPress, style}) {
    return (
        <View style={styles.container}>
            <Text style={[styles.text, style]}>{title}</Text>
            <View style={styles.icon}>
                <TouchableOpacity>
                    <MaterialCommunityIcons name="download" size={24} color="black" />
                </TouchableOpacity>
                <TouchableOpacity>
                    <MaterialCommunityIcons name="arrow-expand" size={24} color="black" marginLeft={20}/>
                </TouchableOpacity>
            </View>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        backgroundColor: '#b6b0b0ff',
        borderColor: 'black',
        borderRadius: 2,
        borderWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 10, 
        marginBottom: 5,
    },
    icon: {
        flexDirection: 'row',
        padding: 5,
    },
    text: {
        color: 'black',
        fontSize: 18, 
        fontWeight: 'bold',
        padding: 5,
    }
})
export default PreviousScan;