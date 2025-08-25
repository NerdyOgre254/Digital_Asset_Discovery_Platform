import AppButton from "../components/AppButton";
import { ScrollView, View, StyleSheet, Text, TextInput, Button } from "react-native";
import Screen from "../components/Screen";
import { useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';


function Home(props){
    const navigation = useNavigation();
        const { register, handleSubmit } = useForm();
        const onSubmit = async (data) => {
            try {
                const response = await fetch('http://localhost/auth/login', {
                    method: 'POST', //maybe?
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });
    
                if (!response.ok) {
                    //throw an error
                }
    
                const result = await response.json();
                console.log("Retrieved from server...", result);
            } catch (error) {
                console.error("Something went wrong")
            }
        }
    return (
        <>
        <Screen style={styles.container}>
        <ScrollView>
            <View style={styles.form}>
            <Text style={styles.text}>Enter your IP address:</Text>
            <TextInput {...register("IPaddress")} style={styles.input}  placeholder="IP address" ></TextInput>
            <AppButton title="Scan" onPress={handleSubmit(onSubmit)}></AppButton>
            </View>      
        </ScrollView>
        </Screen>
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#3a363bff',
        color: 'white',
    },
    container: {
        backgroundColor: '#afd7ad',
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 10,
        color: 'red',
    },
    form: {
        backgroundColor: "white",
        padding: 20,
        marginTop: 100,
        width: 350,
        borderRadius: 10,
        shadowColor: "black",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.75,
        shadowRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    homeButton: {
        position: 'absolute',
        bottom: 5,
        backgroundColor: '#36393bff',
        color: 'white',
    },
    input: {
        height: 40, 
        width: 300,
        margin: 12,
        padding: 10, 
        borderWidth: 1,
        borderRadius: 5,
    },
    link: {
        marginVertical: 20,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 20, // prevents cutoff at bottom
    },
    text: {
        paddingLeft: 10,
        fontSize: 16,
    }

})

export default Home;