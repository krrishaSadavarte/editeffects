import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, Modal } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Fonts } from './Commoncomponent/Constants';

const FinancialYear = ({ navigation }) => {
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

        navigation.navigate('Dashboard') // close modal

    } catch (err) {
      console.error('Error saving financial year:', err);
    }
  };

  const Content = (
    <View
      style={{
        justifyContent: 'center',
        marginTop: 250,
        padding: 16,
        elevation: 7,
        backgroundColor:'transparent',
        borderRadius:12 ,
        marginHorizontal:20 ,
      }}
    >
      <Image
        source={require('../assets/logo.png')}
        style={{
          height: 100,
          width: 350,
          resizeMode: 'contain',
          alignSelf: 'center',
          margin:10
        }}
      />
      <Text
        style={{
          fontSize: 17,
          marginBottom: 10,
          fontFamily: Fonts.Medium,
          alignSelf: 'center',
          marginTop: 30,
        }}
      >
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
          placeholderStyle={{ fontSize: 16, color: '#999' }}
          selectedTextStyle={{ fontSize: 16 }}
          autoScroll={false}
          data={financialYears}
          labelField="label"
          valueField="value"
          placeholder="Select year"
          value={selectedFY}
          onChange={(item) => setSelectedFY(item.value)}
        />
      )}
      <TouchableOpacity
        onPress={saveYearAndProceed}
        style={{
          backgroundColor: '#ff5f6d',
          height: 48,
          justifyContent: 'center',
          borderRadius: 6,
        }}
      >
        <Text
          style={{
            color: 'white',
            fontFamily: Fonts.Medium,
            fontSize: 14,
            textAlign: 'center',
          }}
        >
          Continue to Dashboard
        </Text>
      </TouchableOpacity>
    </View>
  );



  return <View style={{ flex: 1 }}>{Content}</View>;
};

export default FinancialYear;
