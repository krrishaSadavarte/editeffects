import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Keyboard, Image, ActivityIndicator, Platform } from 'react-native'
import React, { useEffect, useState } from 'react'
import Header from '../Commoncomponent/Header'
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import MyButton from '../Commoncomponent/MyButton';
import { Fonts, Colors, API } from '../Commoncomponent/Constants';
import { useFocusEffect } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import DocumentPicker from "react-native-document-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { combineSlices } from '@reduxjs/toolkit';
const AddSalary = ({ navigation, route }) => {
    const { staffId , month ,description,amount,salaryid,date_salary} = route.params || {};
    console.log('salaryid',salaryid);
    const [Data, setData] = useState([]);
    const [Amount, setAmount] = useState(amount || '');
    const [Note, setNote] = useState(description||""); // separate from hobby
    const [formattedDate, setFormattedDate] = useState(date_salary||"");
    const [errors, setErrors] = useState({});
    const [showPicker, setShowPicker] = useState(false);
    const [mainloading, setMainloading] = useState(false);
    const [loading, setLoading] = useState(false);
     const months = [
        {label: 'January', value: '01'},
        {label: 'February', value: '02'},
        {label: 'March', value: '03'},
        {label: 'April', value: '04'},
        {label: 'May', value: '05'},
        {label: 'June', value: '06'},
        {label: 'July', value: '07'},
        {label: 'August', value: '08'},
        {label: 'September', value: '09'},
        {label: 'October', value: '10'},
        {label: 'November', value: '11'},
        {label: 'December', value: '12'},
      ];
      const [selectedMonth, setSelectedMonth] = useState(month||null);
      const selectedMonthLabel = months.find(m => m.value === selectedMonth)?.label || "";

  const handleChange = (event, selectedDate) => {
     if (Platform.OS === "android" && event.type === "dismissed") {
        setShowPicker({ field: "", visible: false });
        setShowPicker(false);
        return;
    }

    if (selectedDate) {
      setDate(selectedDate);
      setShowPicker(false);
      // Format to DD/MM/YYYY
      const day = selectedDate.getDate().toString().padStart(2, "0");
      const month = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
      const year = selectedDate.getFullYear();
      setFormattedDate(`${day}-${month}-${year}`);
    }
  };
    const handleValidation = () => {
  let tempErrors = {};

  // Staff Name
  if (!selectedMonth || selectedMonth.trim() === "") {
    tempErrors.selectedMonth = true;
  }

  // Staff Mobile (must be 10 digits)
  if (!Amount) {
    tempErrors.Amount = true;
  }


  // Note
  if (!Note || Note.trim() === "") {
    tempErrors.Note = true;
  }

  // Office Joining Date
  if (!formattedDate) {
    tempErrors.joiningDate = true;
  }

  setErrors(tempErrors);
  return Object.keys(tempErrors).length === 0;
};
    const AddSalary = async () => {
        if (!handleValidation()) return;
        console.log('add')
        setLoading(true);
        const url = API.add_salary;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                month: selectedMonth,
                staff: staffId,
                salary_amount: Amount,
                notes: Note,
                staff_salary_date:formattedDate
            }),
        });
        const result = await response.json();
        console.log('rr',result);
        if (result.code == 200) {
          console.log('done');
            navigation.goBack();
        } else {
            console.log('error while adding Staff');
        }
        setLoading(false);
    };

    const updateExpense = async () => {
        // if (!handleValidation()) return;
        setLoading(true);
        console.log('update')
        const url = API.update_salary;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                staff_salary_id: salaryid,
                month: selectedMonth,
                staff: staffId,
                salary_amount: Amount,
                notes: Note,
                staff_salary_date:formattedDate
            }),
        });
        const result = await response.json();
        if (result.code == "200") {
            navigation.goBack();
        } else {
            console.log('error while update Staff');
        }
        setLoading(false);
    };

    if (mainloading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.appcolor} />
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <Header headername={salaryid? 'Update Salary':'Add Salary'} />
            <View style={{ flex: 1, margin: 10, }}>
                <ScrollView nestedScrollEnabled={true} keyboardShouldPersistTaps='handled'>
                    <Text style={styles.label}>Month: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                     {/* Month Dropdown */}
                              <View style={{flex: 1, marginLeft: 5}}>
                                <Dropdown
                                    style={{
                                        height: 42,
                                        borderColor: '#ccc',
                                        borderWidth: 1,
                                        borderRadius: 10,
                                        paddingHorizontal: 5,
                                        backgroundColor: '#f9f9f9',
                                        marginBottom: 5
                                    }}
                                    placeholderStyle={{
                                        color: 'grey',
                                        fontSize: 14,
                                        fontFamily: Fonts.Regular,
                                    }}
                                    selectedTextStyle={{
                                        color: '#000',
                                        fontSize: 14,
                                        fontFamily: Fonts.Regular,
                                    }}
                                    itemTextStyle={{ fontSize: 14, color: '#000', paddingVertical: 0 }}
                                    containerStyle={{ borderRadius: 8, paddingVertical: 0 }}
                                    data={months}
                                    labelField="label"
                                    valueField="value"
                                    placeholder="Select Month"
                                    value={selectedMonth}  // ✅ only the value
                                    onChange={item => setSelectedMonth(item.value)}
                                    flatListProps={{
                                        contentContainerStyle: { paddingVertical: 0 },
                                    }}
                                    renderItem={(item) => (
                                        <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                                        <Text
                                            style={{
                                            fontSize: 12,
                                            fontWeight: "400",
                                            color: "#000",
                                            fontFamily: Fonts.Regular,
                                            }}
                                        >
                                            {item.label}
                                        </Text>
                                        </View>
                                    )}
                                />
                              </View>
                               {errors.selectedMonth &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }

                    <Text style={styles.label}>Amount. : <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <MaterialIcons name="attach-money" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Amount"
                            value={Amount}
                            maxLength={10}
                            keyboardType='numeric'
                            onChangeText={setAmount}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.Amount &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }
                    </View>

                    <Text style={styles.label}>Note: <Text style={{ color: 'red' }}>
                        *</Text> </Text>
                    <View style={styles.inputContainer}>
                        <Feather name="clipboard" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Note"
                            value={Note}
                            onChangeText={setNote}
                            multiline={true}
                            style={[styles.input, { minHeight: 60 }]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.Note && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>
                     <Text style={styles.label}>Date : <Text style={{ color: 'red' }}>
                        *</Text></Text>

                    <TouchableOpacity onPress={() => setShowPicker(true)} activeOpacity={0.8}>
                        <View style={styles.inputContainer}>
                        <FontAwesome
                            name="calendar"
                            size={20}
                            color={'black'}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            placeholder="DD/MM/YYYY"
                            value={formattedDate}
                            editable={false} // stop typing
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.joiningDate && <MaterialIcons name="error-outline" size={20} color="red" />}

                        </View>

                    </TouchableOpacity>

                    {showPicker && (
                        <DateTimePicker
                        value={formattedDate}
                        mode="date"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        onChange={handleChange}
                        />
                        
                    )}

                    {loading ?
                        <ActivityIndicator size="large" color={Colors.appcolor} />
                        : <View style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                            <MyButton btnname={'Save'} btnwidth={200} textcolor={Colors.btntext} fontfamily={Fonts.Bold} fontsize={14} runFunc={salaryid? updateExpense: AddSalary} />
                        </View>
                    }
                </ScrollView>
            </View>
        </View>
    )
}

export default AddSalary
const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        paddingHorizontal: 10,
        marginBottom: 15,
        backgroundColor: Colors.inputtextbgc
    },
    label: {
        fontSize: 14,
        fontFamily: Fonts.Medium,
        marginBottom: 5,
        color: 'black',
        marginLeft: 5,
    },
    inputIcon: {
        marginRight: 10
    },
    input: {
        flex: 1,
        height: 40,
        fontSize: 14,
        fontFamily: Fonts.Regular,
        color: 'black'
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: 20,
        resizeMode: 'cover',
    }
})