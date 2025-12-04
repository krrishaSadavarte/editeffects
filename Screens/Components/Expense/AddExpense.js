import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, Platform } from 'react-native'
import React, {useState } from 'react'
import Header from '../Commoncomponent/Header'
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MyButton from '../Commoncomponent/MyButton';
import { Fonts, Colors, API } from '../Commoncomponent/Constants';
import DateTimePicker from "@react-native-community/datetimepicker";
const AddExpense = ({ navigation, route }) => {
    const { staffid , title ,date_expense,description ,expense_amount} = route.params || {};
    const [Data, setData] = useState([]);
    const [Title, setTitle] = useState(title || '');
    const [ExpenseAmt, setExpenseAmt] = useState(expense_amount || '');
    const [Description, setDescription] = useState(description||""); // separate from hobby
    const [formattedDate, setFormattedDate] = useState(date_expense||"");
    const [errors, setErrors] = useState({});
    const [date, setDate] = useState(Data.office_joining_date || new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [loading, setLoading] = useState(false);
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
        if (!Title || Title.trim() === "") {
            tempErrors.Title = true;
        }
        // Staff Mobile (must be 10 digits)
        if (!ExpenseAmt) {
            tempErrors.ExpenseAmt = true;
        }
        // Description
        if (!Description || Description.trim() === "") {
            tempErrors.Description = true;
        }
        // Office Joining Date
        if (!formattedDate) {
            tempErrors.joiningDate = true;
        }
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const addExpense = async () => {
        if (!handleValidation()) return;
        setLoading(true);
        const url = API.add_expense;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: Title,
                expense_amount: ExpenseAmt,
                expense_description: Description,
                expense_date: date,
            }),
        });
        const result = await response.json();
        if (result.code == 200) {
            navigation.goBack();
        } else {
            console.log('error while adding Staff');
        }
        setLoading(false);
    };

    const updateExpense = async () => {
        setLoading(true);

        const url = API.update_expense;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                expense_id: staffid,
                title: Title,
                expense_amount: ExpenseAmt,
                expense_description: Description,
                expense_date: date,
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

    return (
        <View style={{ flex: 1 }}>
            <Header headername={staffid ? 'Update Expense' : 'Add Expense'} />
            <View style={{ flex: 1, margin: 10, }}>
                <ScrollView nestedScrollEnabled={true} keyboardShouldPersistTaps='handled'>
                    <Text style={styles.label}>Title: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="user" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Title"
                            value={Title}
                            onChangeText={setTitle}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.Title &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }
                    </View>

                    <Text style={styles.label}>Expense Amt. : <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <MaterialIcons name="attach-money" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Expense Amount"
                            value={ExpenseAmt}
                            maxLength={10}
                            keyboardType='numeric'
                            onChangeText={setExpenseAmt}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.ExpenseAmt &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }
                    </View>

                    <Text style={styles.label}>Description: <Text style={{ color: 'red' }}>
                        *</Text> </Text>
                    <View style={styles.inputContainer}>
                        <Feather name="clipboard" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Description"
                            value={Description}
                            onChangeText={setDescription}
                            multiline={true}
                            style={[styles.input, { minHeight: 60 }]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.Description && <MaterialIcons name="error-outline" size={20} color="red" />}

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
                        value={date}
                        mode="date"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        onChange={handleChange}
                        />
                        
                    )}

                    {loading ?
                        <ActivityIndicator size="large" color={Colors.appcolor} />
                        : <View style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                            <MyButton btnname={'Save'} btnwidth={200} textcolor={Colors.btntext} fontfamily={Fonts.Bold} fontsize={14} runFunc={staffid ? updateExpense : addExpense} />
                        </View>
                    }
                </ScrollView>
            </View>
        </View>
    )
}

export default AddExpense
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
        height: 45,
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