import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  StatusBar,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import MyButton from '../Commoncomponent/MyButton';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import {useFocusEffect} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {Dropdown} from 'react-native-element-dropdown';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ListExpense = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [ListExpense, setListExpense] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [selectedStaff, setselectedStaff] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [financialYearData, setFinancialYearData] = useState(null);
  const [pickerMode, setPickerMode] = useState('date'); // "date" or "month"
  const [activeField, setActiveField] = useState(''); // start, end, mo
  const [showPicker, setShowPicker] = useState(false);
  const [showEndPicker, setEndShowPicker] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  // For formatted values
  const [startFormattedDate, setStartFormattedDate] = useState('');
  const [endFormattedDate, setEndFormattedDate] = useState('');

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
  const [selectedMonth, setSelectedMonth] = useState(null);

  useEffect(() => {
    const getFinancialYear = async () => {
      try {
        const storedFY = await AsyncStorage.getItem('financialYear');
        if (storedFY) {
          setFinancialYearData(JSON.parse(storedFY));
        }
      } catch (err) {
        console.error('Error fetching financial year:', err);
      }
    };

    getFinancialYear();
  }, []);
  const openPicker = (field, mode = 'date') => {
    setActiveField(field);
    setPickerMode(mode);
    setShowPicker(true);
  };
  const formatDate = (date) => {
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

  // Start Date Change
 const onStartChange = (event, selectedDate) => {
  if (Platform.OS === "android" && event.type === "dismissed") {
    setShowPicker(false);
    return;
  }

  setShowPicker(false);

  if (selectedDate) {
    setStartDate(selectedDate);
    setStartFormattedDate(formatDate(selectedDate));

    // Reset end date if it's earlier than new start date
    if (endDate && selectedDate > endDate) {
      setEndDate(null);
      setEndFormattedDate('');
    }
  }
};

const onEndChange = (event, selectedDate) => {
  if (Platform.OS === "android" && event.type === "dismissed") {
    setEndShowPicker(false);
    return;
  }

  setEndShowPicker(false);

  if (selectedDate) {
    if (startDate && selectedDate < startDate) {
      Alert.alert("Invalid Date", "End date should be greater than Start date");
      return;
    }

    setEndDate(selectedDate);
    setEndFormattedDate(formatDate(selectedDate));
  }
};

  const ListExpenseData = async () => {
    setMainloading(true);
    const url = API.list_expense;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from_date: startFormattedDate,
        till_date: endFormattedDate,
        month: selectedMonth,
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      setListExpense(result.payload);
      setFilteredList(result.payload);
    } else {
      setListExpense([]);
      setFilteredList([]);
    }
    setMainloading(false);
  };
  useFocusEffect(
    React.useCallback(() => {
      ListExpenseData();
      setselectedStaff(null);
    }, [startFormattedDate, endFormattedDate, selectedMonth,financialYearData]),
  );

  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_expense, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({expense_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setselectedStaff(null);
        ListExpenseData();
      } else {
        console.log('Failed to delete staff.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setMainloading(false);
    }
  };

  const handleConfirmDelete = () => {
    if (staffToDelete) {
      deletestaff(staffToDelete.expense_id); // ✅ call API
    }
    setShowDeleteModal(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const StaffTable = ({data}) => {
    return (
      <ScrollView style={{marginBottom: 20}}>
        <View style={styles.tableContainer}>
          {/* Header Row */}
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.cell, styles.headerText, {width: 50}]}>
              Sr No.
            </Text>
             <Text style={[styles.cell, styles.headerText, {width: 120}]}>
              Expense Date
            </Text>
            <Text style={[styles.cell, styles.headerText, {width: 120}]}>
              Title
            </Text>
            <Text style={[styles.cell, styles.headerText, {width: 100}]}>
              Expense Amt.
            </Text>
            <Text style={[styles.cell, styles.headerText, {width: 150}]}>
              Description
            </Text>
           
            {/* <Text style={[styles.cell, styles.headerText, {width: 120}]}>
              Entry Date
            </Text> */}
          </View>

          {/* Data Rows */}
          {data.map((item, index) => (
            <TouchableOpacity
              key={item.expense_id}
              onLongPress={() => {
                if (selectedStaff?.expense_id == item.expense_id) {
                  setselectedStaff(null); // deselect
                } else {
                  setselectedStaff(item); // select
                }
              }}
              // activeOpacity={1}
              style={[
                styles.row,
                selectedStaff?.expense_id == item.expense_id && {
                  backgroundColor: '#fef3cd',
                  borderColor: Colors.appcolor,
                  borderWidth: 1.5,
                },
              ]}>
              <Text style={[styles.cell, {width: 50}]}>{index + 1}</Text>
               <Text style={[styles.cell, {width: 120}]}>
                {item.expense_date}
              </Text>
              <Text style={[styles.cell, {width: 120}]}>{item.title}</Text>
              <Text style={[styles.cell, {width: 100}]}>
                {item.expense_amount}
              </Text>
              <Text style={[styles.cell, {width: 150}]}>
                {item.expense_description}
              </Text>             
            </TouchableOpacity>
          ))}

          {/* ✅ Total Row */}
          <View style={[styles.row, {backgroundColor: '#f1f1f1'}]}>
            <Text style={[styles.cell, {width: 50}]}></Text>
            <Text style={[styles.cell, {width: 120}]}></Text>
            <Text style={[styles.cell, {width: 120, fontWeight: 'bold'}]}>
              Total
            </Text>
            <Text style={[styles.cell, {width: 100, fontWeight: 'bold'}]}>
              {data.reduce(
                (sum, item) => sum + Number(item.expense_amount || 0),
                0,
              )}
            </Text>
            <Text style={[styles.cell, {width: 150}]}></Text>
          </View>
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={{flex: 1}}>
      <View>
        <StatusBar backgroundColor={Colors.appcolor} barStyle="dark-content" />
        <View
          style={{
            backgroundColor: Colors.appcolor,
            flexDirection: 'row',
            height: 50,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{paddingLeft: 10}}>
            <Feather name="arrow-left" size={25} color={Colors.btntext} />
          </TouchableOpacity>
          <Text
            numberOfLines={1}
            style={{
              color: 'white',
              fontFamily: Fonts.Bold,
              fontSize: 16,
              marginLeft: 0,
            }}>
            {'Expense List'}
          </Text>
          {selectedStaff ? (
            <View
              style={{
                gap: 5,
                flexDirection: 'row',
                justifyContent: 'space-around',
                marginHorizontal: 20,
                marginBottom: 10,
              }}>
              <TouchableOpacity
                onPress={() => {
                  setselectedStaff(null);
                  navigation.navigate('AddExpense', {
                    staffid: selectedStaff.expense_id,
                    expense_amount: selectedStaff.expense_amount,
                    title: selectedStaff.title,
                    description: selectedStaff.expense_description,
                    date_expense: selectedStaff.expense_date,
                  });
                }}
                style={{backgroundColor: Colors.appcolor, borderRadius: 10}}>
                <Feather name="edit" size={20} color={Colors.ICON} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setStaffToDelete(selectedStaff); // keep the staff info
                  setShowDeleteModal(true); // open modal
                }}
                style={{borderRadius: 10}}>
                <Feather name="trash-2" size={20} color={Colors.ICON} />
              </TouchableOpacity>
            </View>
          ) : (
            <Text
              style={{
                color: Colors.appcolor,
                fontFamily: 'Inter-Regular',
                fontSize: 18,
                marginLeft: 20,
              }}>
              ..
            </Text>
          )}
        </View>
      </View>
      <View style={{margin: 10}}>
        {/* Date Filters */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 0,
          }}>
         {/* Start Date */}
        <View style={{ flex: 1, marginRight: 5 }}>
          <TouchableOpacity
            onPress={() => openPicker('start', 'date')}
            style={{
              flexDirection: 'row',            // 🔹 text + icon row
              justifyContent: 'space-between', // text left, icon right
              alignItems: 'center',
              paddingHorizontal: 10,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 10,
              backgroundColor: '#f9f9f9',
            }}>
            <Text style={{ fontFamily: Fonts.Regular, fontSize: 11 }}>
              {startFormattedDate || 'Start Date'}
            </Text>
            <Icon name="calendar" size={16} color="#555" />
          </TouchableOpacity>
        </View>

        {/* End Date */}
        <View style={{ flex: 1, marginHorizontal: 0 }}>
          <TouchableOpacity
            onPress={() => setEndShowPicker(true)}
            style={{
              flexDirection: 'row',            // 🔹 text + icon row
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 10,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 10,
              backgroundColor: '#f9f9f9',
            }}>
            <Text style={{ fontFamily: Fonts.Regular, fontSize: 11 }}>
              {endFormattedDate || 'End Date'}
            </Text>
            <Icon name="calendar" size={16} color="#555" />
          </TouchableOpacity>
        </View>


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
              }}
              placeholderStyle={{
                color: 'black',
                fontSize: 14,
                fontFamily: Fonts.Regular,
              }}
              selectedTextStyle={{
                color: '#000',
                fontSize: 14,
                fontFamily: Fonts.Regular,
              }}
              itemTextStyle={{fontSize: 14, color: '#000', paddingVertical: 0}} // reduce padding
              containerStyle={{borderRadius: 8, paddingVertical: 0}}
              data={months}
              labelField="label"
              valueField="value"
              placeholder="Month"
              value={selectedMonth}
              flatListProps={{
                contentContainerStyle: {paddingVertical: 0}, // 🔑 remove extra list padding
              }}
              onChange={item => setSelectedMonth(item.value)}
            />
          </View>
        </View>
      </View>

      {/* Show Picker only when needed */}
     {/* Start Date Picker */}
{showPicker && (
  <DateTimePicker
    value={startDate || new Date()}
    mode="date"
    display="default"
    onChange={onStartChange}
  />
)}

{/* End Date Picker */}
{showEndPicker && (
  <DateTimePicker
    value={endDate || new Date()}
    mode="date"
    display="default"
    onChange={onEndChange}
    minimumDate={startDate || new Date()} // 👈 Disable all dates before start date
  />
)}

      {mainloading ? (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          <ActivityIndicator size="large" color={Colors.appcolor} />
        </View>
      ) : (
        <View style={{flex: 1}}>
          {filteredList.length == 0 ? (
            <Text
              style={{
                textAlign: 'center',
                marginTop: 20,
                fontFamily: Fonts.Medium,
              }}>
              No Staff Found
            </Text>
          ) : (
            <ScrollView horizontal>
              <StaffTable data={filteredList} />
            </ScrollView>
          )}
        </View>
      )}

      <View style={{justifyContent: 'flex-end', margin: 10}}>
        <MyButton
          btnname={'Add Expense'}
          btnwidth={200}
          textcolor={Colors.btntext}
          fontfamily={Fonts.Bold}
          fontsize={14}
          runFunc={() => navigation.navigate('AddExpense')}
        />
      </View>
      <DeleteConfirmModal
        visible={showDeleteModal}
        title="Confirm Delete"
        message={`Are you sure you want to delete ${staffToDelete?.title}?`}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
};

export default ListExpense;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 3,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#ccc',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 10,
    borderWidth: 0.5,
    borderColor: '#ccc',
  },
  initialsCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e75480',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontSize: 20,
    fontFamily: Fonts.Semibold,
  },
  details: {
    flex: 1,
    marginLeft: 0,
  },
  name: {
    fontSize: 14,
    fontFamily: Fonts.Semibold,
    color: '#000',
  },
  role: {
    fontSize: 12,
    color: '#555',
    fontFamily: Fonts.Regular,
  },
  date: {
    fontSize: 13,
    color: '#888',
    fontFamily: Fonts.Regular,
  },
  right: {
    alignItems: 'flex-end',
  },
  badge: {
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: Fonts.Medium,
  },
  icons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  card: {
    marginVertical: 6,
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
    elevation: 2,
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    overflow: 'scroll',
    margin: 3,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  headerRow: {
    backgroundColor: '#f1f1f1',
  },
  cell: {
    height: 'auto', // 🔹 fixed height
    justifyContent: 'center',
    textAlign: 'center',
    fontSize: 10,
    fontFamily: Fonts.Regular,
    color: '#000',
    borderRightWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 5,
    textAlignVertical: 'center', // for Android vertical align
    paddingVertical:5
  },
  headerText: {
    fontFamily: Fonts.Semibold,
  },
    row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  headerRow: {
    backgroundColor: '#f1f1f1',
  },
  cell: {
    height: 'auto', // 🔹 fixed height
    justifyContent: 'center',
    textAlign: 'center',
    fontSize: 12,
    fontFamily: Fonts.Regular,
    color: '#000',
    borderRightWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 5,
    textAlignVertical: 'center', // for Android vertical align
    paddingVertical:2,
    textTransform:'capitalize'
  },
  headerText: {
    fontFamily: Fonts.Semibold,
  },
});
