import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, SafeAreaView, ScrollView, Dimensions, StatusBar, ActivityIndicator, ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { API, Colors, Fonts } from './Commoncomponent/Constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const Login = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [mobileerror, setMobileerror] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [loading, setLoading] = useState(false)

    const handleValidation = () => {
        if (!email) {
            setMobileerror('Please enter email or mobile no');
        } else {
            setMobileerror('');
        }

        if (!password) {
            setPasswordError('Please enter your password');
        }
        else {
            setPasswordError('');
        }
    };

    const handleLogin = async () => {
        handleValidation();
        if (email && password) {
            setLoading(true);

            const url = API.login;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user: email,
                    password: password,
                }),
            });

            const result = await response.json();
            if (result.code == 200) {
                await AsyncStorage.setItem('admin_id', result.payload.admin_id);
                await AsyncStorage.setItem('username', result.payload.username);
                navigation.reset({
                    index: 0,
                    routes: [{ name: "FinancialYear" }]
                });

            } else {
                setError(result.message);
            }
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <StatusBar backgroundColor={Colors.appcolor} barStyle='dark-content' />
            <View style={styles.container}>
                <ImageBackground source={require('../assets/photographer.jpg')} style={[styles.image,{justifyContent: 'center',alignItems: 'center',}]} resizeMode="cover">
                    <Image source={require('../assets/logo.png')} style={{width: 370, height: 370,alignSelf:'center',marginStart:15}}resizeMode='contain'/>
                </ImageBackground>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
                    <View style={styles.subview}>
                        <Text style={[styles.loginText, { color: 'black', marginBottom: 20, marginTop: 10, fontSize: 18 }]}>Login</Text>
                        {/* Email Input */}
                        <Text style={styles.label}>Email</Text>
                        <View style={[styles.inputContainer, { marginBottom: mobileerror ? 5 : 15 }]}>
                            <Icon name="email-outline" size={20} color={'black'} style={styles.inputIcon} />
                            <TextInput 
                                placeholder="Enter your email"
                                value={email}
                                onChangeText={setEmail}
                                style={styles.input}
                                placeholderTextColor={Colors.PLACEHOLDER}
                            />
                        </View>
                        {mobileerror ? <Text style={{ color: 'red', marginLeft: 0, marginTop: 0, fontFamily: 'Inter-Regular' }}>{mobileerror}</Text> : ''}

                        <Text style={styles.label}>Password</Text>
                        <View style={[styles.inputContainer, { marginBottom: passwordError ? 5 : 15 }]}>
                            <Icon name="lock-outline" size={20} color={'black'} style={styles.inputIcon} />
                            <TextInput
                                placeholder="Enter your password"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                style={styles.input}
                                placeholderTextColor={Colors.PLACEHOLDER}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                <Icon name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={'black'} style={styles.inputIcon} />
                            </TouchableOpacity>
                        </View>
                        {passwordError ? <Text style={{ color: 'red', marginLeft: 0, marginTop: 0, fontFamily: 'Inter-Regular' }}>{passwordError}</Text> : ''}

                        {loading ? (
                            <ActivityIndicator size="large" color={Colors.appcolor} />
                        ) : (
                            <TouchableOpacity onPress={handleLogin} style={styles.loginButton}>
                                <Text style={styles.loginText}>Login</Text>
                            </TouchableOpacity>
                        )}
                        {error ? <Text style={{ color: 'red', marginLeft: 0, marginTop: 0, fontFamily: 'Inter-Regular' ,alignSelf:'center'}}>*{error}</Text> : ''}
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default Login;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    image: {
        width: width,
        height: width * 0.65,
        alignSelf: 'center',
        marginBottom: 0,
        opacity: 0.2
    },
    subview: {
        flex: 1,
        backgroundColor: '#f2f2f2',
        paddingTop: 10,
        paddingHorizontal: 15,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        paddingHorizontal: 10,
        backgroundColor: Colors.inputtextbgc
    },
    label: {
        fontSize: 14,
        fontFamily: Fonts.Semibold,
        marginBottom: 5,
        color: 'black',
        marginLeft: 5,
    },
    inputIcon: {
        marginRight: 10
    },
    input: {
        flex: 1,
        height: 45,
        fontSize: 14,
        fontFamily: Fonts.Regular,
        color: 'black'
    },

    loginButton: {
        backgroundColor: Colors.buttonbgcolor,
        paddingVertical: 13,
        borderRadius: 25,
        // marginBottom: 25,
        marginTop: 20,
    },
    loginText: {
        textAlign: 'center',
        color: Colors.btntext,
        fontSize: 16,
        fontFamily: Fonts.Bold
    },
    orText: {
        textAlign: 'center',
        marginBottom: 20,
        color: Colors.text,
        fontFamily: Fonts.Regular
    },
    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20
    },
    socialIcon: {
        marginHorizontal: 5,
        backgroundColor: Colors.white,
        height: 40,
        width: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center'
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20
    },
    footerText: {
        fontFamily: Fonts.Regular,
        color: '#333'
    },
    signUp: {
        color: '#000',
        fontFamily: Fonts.Bold
    }
});
