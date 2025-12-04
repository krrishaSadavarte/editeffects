import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  TouchableOpacity,
  Image,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Colors, Fonts} from './Commoncomponent/Constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Entypo from 'react-native-vector-icons/Entypo';
import FinancialYear from './FinancialYear';
import { Dropdown } from 'react-native-element-dropdown';

const menuItems = [
  {
    name: 'Staff',
    icon: 'account-tie-outline',
    color: '#FB8C00',
    screen: 'StaffList',
  },
  {
    name: 'Studio',
    icon: 'cube-outline',
    color: '#0288D1',
    screen: 'Packagelist',
  },
  {
    name: 'Expense',
    icon: 'currency-inr',
    color: '#4CAF50',
    screen: 'ListExpense',
  },
  {
    name: 'Manage Work Type',
    icon: 'network',
    color: 'red',
    screen: 'ProductMaster',
  },
];

const Dashboard = ({navigation}) => {
  const [financialYearData, setFinancialYearData] = useState(null);
  const [modal, setmodal] = useState(false);
  const currentYear = new Date().getFullYear();

  // Start from 2024-2025 till currentYear
  const minStartYear = 2024;
  const financialYears = [];
  for (let start = currentYear; start >= minStartYear; start--) {
    const end = start + 1;
    financialYears.push({ label: `${start} - ${end}`, value: `${start} - ${end}` });
  }

  const [selectedFY, setSelectedFY] = useState(null);

  // ✅ Load previously saved FY if exists
  useEffect(() => {
    const loadSelectedFY = async () => {
      try {
        const storedData = await AsyncStorage.getItem('financialYear');
        if (storedData) {
          const parsed = JSON.parse(storedData);
          setSelectedFY(parsed.financialYear); // last saved year
        } else {
          setSelectedFY(financialYears[0].value); // default latest year
        }
      } catch (err) {
        console.error('Error loading financial year:', err);
        setSelectedFY(financialYears[0].value);
      }
    };

    loadSelectedFY();
  }, []);

  const saveYearAndProceed = async () => {
    try {
      const [startYear, endYear] = selectedFY.split(' - ').map(Number);
      const startDate = `01-08-${startYear}`;
      const endDate = `31-07-${endYear}`;
      console.log(startDate, endDate);

      await AsyncStorage.setItem(
        'financialYear',
        JSON.stringify({
          financialYear: selectedFY,
          startDate,
          endDate,
        })
      );

      if (modal === "yes") {
        navigation.goBack(); // close modal
      } else {
        navigation.replace('Dashboard'); // normal flow
      }
    } catch (err) {
      console.error('Error saving financial year:', err);
    }
  };

  useEffect(() => {
    const getFinancialYear = async () => {
      try {
        const storedFY = await AsyncStorage.getItem('financialYear');
        if (storedFY || username) {
          setFinancialYearData(JSON.parse(storedFY));
        }
      } catch (err) {
        console.error('Error fetching financial year:', err);
      }
    };

    getFinancialYear();
  }, []);
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.appcolor} barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('DrawerNavigation')}>
          <Icon name="menu" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Icon name="bell-outline" size={24} color="black" />
      </View>

      <View
        style={{
          backgroundColor: Colors.appcolor,
          height: '30%',
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30,
          flexDirection: 'row',
          paddingHorizontal: 20,
          paddingTop: 20,
        }}>
        <Image
          source={require('../assets/editeffects.png')}
          style={{
            tintColor: 'white',
            height: 100,
            width: 150,
            resizeMode: 'contain',
            marginTop: 20,
          }}
        />
        <View
          style={{
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 20,
          }}>
          <Text
            style={{
              fontSize: 13,
              fontFamily: Fonts.Regular,
              color: Colors.text,
            }}>
            Current Financial Year
          </Text>
          <Text
            style={{
              fontSize: 13,
              fontFamily: Fonts.Regular,
              color: Colors.text,
              marginTop: 5,
            }}>
            {financialYearData?.financialYear || ''}
          </Text>
          <TouchableOpacity
            onPress={() => setmodal(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 2,
              paddingHorizontal: 10,
              borderWidth: 1,
              borderColor: 'white',
              marginTop: 10,
              backgroundColor: 'white',
              borderRadius: 6,
            }}>
            <Entypo name="swap" size={17} color="black" />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 12,
                fontFamily: Fonts.Regular,
                color: 'black',
              }}>
              Switch Year
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.scrollWrapper}>
        <ScrollView contentContainerStyle={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              onPress={() => {
                if (item.screen) {
                  navigation.navigate(item.screen);
                }
              }}
              key={index}
              style={styles.menuItem}>
              {item.image ? (
                <Image
                  source={item.image}
                  tintColor={item.color}
                  style={{width: 30, height: 30, resizeMode: 'contain'}}
                />
              ) : (
                <Icon name={item.icon} size={30} color={item.color} />
              )}
              <Text style={styles.menuLabel}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <Modal
        visible={modal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setmodal(false)}>
        <TouchableOpacity style={{flex:1,backgroundColor: 'rgba(0,0,0,0.5)',elevation: 7,
              justifyContent: 'center',

        }} onPress={() => setmodal(false)}>
          <View
            style={{
              // marginTop: 250,
              padding: 16,
              borderRadius: 12,
              marginHorizontal: 20,
              backgroundColor:'white'
            }}>
            <Image
              source={require('../assets/logo.png')}
              style={{
                height: 100,
                width: 350,
                resizeMode: 'contain',
                alignSelf: 'center',
                margin: 10,
              }}
            />
            <Text
              style={{
                fontSize: 17,
                marginBottom: 10,
                fontFamily: Fonts.Medium,
                alignSelf: 'center',
                marginTop: 30,
              }}>
              Select Financial Year
            </Text>
            {selectedFY && (
              <Dropdown
                style={{
                  height: 50,
                  borderColor: '#ccc',
                  borderWidth: 1,
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  backgroundColor: '#fff',
                  marginBottom: 10,
                }}
                placeholderStyle={{fontSize: 16, color: '#999'}}
                selectedTextStyle={{fontSize: 16}}
                autoScroll={false}
                data={financialYears}
                labelField="label"
                valueField="value"
                placeholder="Select year"
                value={selectedFY}
                onChange={item => setSelectedFY(item.value)}
              />
            )}
            <TouchableOpacity
              onPress={saveYearAndProceed}
              style={{
                backgroundColor: '#ff5f6d',
                height: 48,
                justifyContent: 'center',
                borderRadius: 6,
              }}>
              <Text
                style={{
                  color: 'white',
                  fontFamily: Fonts.Medium,
                  fontSize: 14,
                  textAlign: 'center',
                }}>
                Continue to Dashboard
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default Dashboard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: Colors.appcolor,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: Fonts.Bold,
    color: Colors.text,
  },
  subHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  brand: {
    color: Colors.text,
    fontSize: 16,
    fontFamily: Fonts.Bold,
  },
  updateText: {
    color: 'white',
    marginTop: 4,
  },
  scrollWrapper: {
    flex: 1,
    marginTop: -30,
  },
  menuContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 20,
    paddingHorizontal: 5,
    paddingTop: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  menuItem: {
    width: '23%', // adjusted to allow spacing for 4 in a row
    margin: 1.5,
    alignItems: 'center',
    marginBottom: 20,
  },

  menuLabel: {
    fontSize: 12,
    textAlign: 'center',
    color: Colors.listtext,
    fontFamily: Fonts.Regular,
  },
});
