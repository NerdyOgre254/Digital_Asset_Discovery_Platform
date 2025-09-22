import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PreviousScan({
  title,
  subtitle,
  onPress,        
  onExpand,       
  onDownload,     
  style,
}) {
  return (
    <TouchableOpacity
      style={[styles.container, style]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      <View style={styles.texts}>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.sub}>{subtitle}</Text>}
      </View>

      <View style={styles.icons}>
        <TouchableOpacity
          onPress={onDownload}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons name="download" size={22} color="black" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onExpand}
          style={{ marginLeft: 16 }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons name="arrow-expand" size={22} color="black" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#b6b0b0ff',
    borderColor: 'black',
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 5,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    width: '100%',
  },
  icons: { 
    alignItems: 'center',
    flexDirection: 'row', 
  },
  sub: { 
    color: '#222', 
    marginTop: 4 
  },
  texts: { 
    flex: 1 
  },
  title: { 
    color: 'black', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },
});
