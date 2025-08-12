import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const BAR_HEIGHT = 60;

const icons = {
  Home: 'home',
  Login: 'login',
  Dashboard: 'view-dashboard',
};

export default function TaskBar() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {['Home','Login','Dashboard'].map((label) => (
        <TouchableOpacity
          key={label}
          style={styles.button}
          onPress={() => navigation.navigate(label)}
        >
          <Icon name={icons[label]} size={24} color="#fff" style={styles.icon} />
          <Text style={styles.buttonText}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: BAR_HEIGHT,
    flexDirection: 'row',
    backgroundColor: '#222',
    borderTopWidth: 1,
    borderTopColor: '#444',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 2,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
  },
});
