import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  Linking,
  StatusBar,
  Alert,
  ScrollView,
  Modal,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import MyButton from '../Commoncomponent/MyButton';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import {useFocusEffect} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {Dropdown} from 'react-native-element-dropdown';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const JobReport = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [JobReport, setJobReport] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [selectedStaff, setselectedStaff] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [pickerMode, setPickerMode] = useState('date'); // "date" or "month"
  const [activeField, setActiveField] = useState(''); // start, end, mo
  const [showPicker, setShowPicker] = useState(false);
  const [showEndPicker, setEndShowPicker] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
   const [StaffNameOption , SetStaffNameOption] = useState([]);
   const [modalVisible, setModalVisible] = useState(false);
   const [selectedRecord, setSelectedRecord] = useState(null);
  const [StaffName , SetStaffName] = useState(null);
  const [Category, setCategory] = useState(null);
  const CategoryOptions = [
    { label: "All", value: " " },
    { label: "Wedding", value: "Wedding" },
    { label: "Pre-Wedding", value: "Pre Wedding" },
  ];
  // For formatted values
  const [startFormattedDate, setStartFormattedDate] = useState('');
  const [endFormattedDate, setEndFormattedDate] = useState('');
  const [financialYearData, setFinancialYearData] = useState(null);
  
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
// Start Date Change
const onStartChange = (event, selectedDate) => {
  if (event.type === 'dismissed') {
    setShowPicker(false);
    return;
  }

  setShowPicker(false);

  if (selectedDate) {
    setStartDate(selectedDate);
    formatStartDate(selectedDate);
  }
};

// End Date Change
const onEndChange = (event, selectedDate) => {
  if (event.type === 'dismissed') {
    setEndShowPicker(false);
    return;
  }

  setEndShowPicker(false);

  if (selectedDate) {
    setEndDate(selectedDate);
    formatEndDate(selectedDate);
  }
};


  // Formatters
  const formatStartDate = date => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    setStartFormattedDate(`${day}-${month}-${year}`);
  };

  const formatEndDate = date => {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    setEndFormattedDate(`${day}-${month}-${year}`);
  };
  const listStaffName = async() => {
      const url = API.list_studio;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Category': 'application/json',
        },
        body: JSON.stringify({ 
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
        }),
      });
      const result = await response.json();
      if (result.code == 200) {
        const data = result.payload;
         // Map API → Dropdown format
        const formatted = data.map((item) => ({
          label: item.studio_name, // what to display
          value: item.studio_id,   // what you store
        }));
      SetStaffNameOption(formatted);
      } else {
        console.log('Error while submitting package');
      }
      
    };
     useFocusEffect(
        React.useCallback(() => {
           listStaffName();
        }, [financialYearData])
      );
  const JobReportData = async () => {
    setMainloading(true);
    const url = API.job_report;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        start_date: startFormattedDate,
        end_date: endFormattedDate,
        studio_id: StaffName,
        category: Category,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      setJobReport(result.payload);
      setFilteredList(result.payload);
    } else {
      setJobReport([]);
      setFilteredList([]);
    }
    setMainloading(false);
  };
  useFocusEffect(
    React.useCallback(() => {
      JobReportData();
      setselectedStaff(null);
    }, [startFormattedDate, endFormattedDate, Category,StaffName]),
  );
  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_expense, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({job_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setselectedStaff(null);
        JobReportData();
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
      deletestaff(staffToDelete.job_id); // ✅ call API
    }
    setShowDeleteModal(false);
  };
  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };
  const renderItem = ({ item, index }) => (
  <View
    style={[
      styles.row,
      selectedStaff?.job_id == item.job_id && {
        backgroundColor: '#fef3cd',
        borderColor: Colors.appcolor,
        borderWidth: 1.5,
      },
    ]}>
    <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
    <Text style={[styles.cell, { width: 120 }]}>{item.type}</Text>
    <Text style={[styles.cell, { width: 200 }]}>{item.couple_name}</Text>
    <Text style={[styles.cell, { width: 120 }]}>{item.work_type_name}</Text>
    <Text style={[styles.cell, { width: 150 }]}>{item.studio_name}</Text>
    <Text style={[styles.cell, { width: 150 }]}>{item.job_receliving_date}</Text>
    <Text style={[styles.cell, { width: 150 }]}>{item.job_deliver_date}</Text>
    <Text style={[styles.cell, { width: 150 }]}>{item.description}</Text>
     <View style={{width: 120, borderRightWidth: 1, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
                 <TouchableOpacity disabled style={{backgroundColor:item.status =='Pending'?'orange':item.status =='Work in Progress'?'#61dcf5':item.status =='Edit Done'?'#ceb3a1':item.status =='Client Sent'?'#ffd75e':item.status =='Changes'?'#738086':item.status =='Changes Done'?'#f6dbe2':item.status =='Job Done'?'#69b190':'red',paddingVertical:5,paddingHorizontal:12,marginHorizontal:12,borderRadius:6}}>
              <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:item.status =='Edit Done' || item.status =='Job Done'?'white':'black'}}>
                 {item.status}
             </Text>
           </TouchableOpacity>
           </View>
    <View
      style={{
        width: 70,
        borderRightWidth: 1,
        borderColor: '#ccc',
        paddingVertical: 3,
        justifyContent: 'center',
      }}>
      <TouchableOpacity
        onPress={() => {
          setSelectedRecord(item);
          setModalVisible(true);
        }}
        style={{
          backgroundColor: 'blue',
          paddingVertical: 5,
          paddingHorizontal: 12,
          marginHorizontal: 7,
          borderRadius: 6,
        }}>
        <Text
          style={{
            fontSize: 12,
            fontFamily: Fonts.Regular,
            alignSelf: 'center',
            textAlign: 'center',
            color: 'white',
          }}>
          View
        </Text>
      </TouchableOpacity>
    </View>
  </View>
  );

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow]}>
      <Text style={[styles.cell, styles.headerText, { width: 50 }]}>Sr No.</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Type</Text>
      <Text style={[styles.cell, styles.headerText, { width: 200 }]}>Couple Name</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Work Type</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Studio Name</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Job Receiving Date</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Job Delivery Date</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Description</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Status</Text>
      <Text style={[styles.cell, styles.headerText, { width: 70 }]}>Action</Text>
    </View>
  );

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
            {'Job Report'}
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
              <TouchableOpacity style={{backgroundColor: Colors.appcolor, borderRadius: 10}}>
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
            <View style={{flex: 1, marginRight: 5, marginHorizontal: 0}}>
              <TouchableOpacity
                onPress={() => openPicker('start', 'date')}
                style={{
                  padding: 7,
                  borderWidth: 1,
                  borderColor: '#ccc',
                  borderRadius: 10,
                  alignItems: 'center',
                  backgroundColor: '#fff',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical:8
                }}>
                <Text style={{fontFamily: Fonts.Regular, fontSize: 11}}>
                  {startFormattedDate || 'Start Date'}
                </Text>
                <Icon name="calendar-today" size={16} color="#555" />
              </TouchableOpacity>
            </View>
          {/* End Date */}
            <View style={{flex: 1, marginHorizontal: 0}}>
              <TouchableOpacity
                onPress={() => setEndShowPicker(true)}
                style={{
                  padding: 7,
                  borderWidth: 1,
                  borderColor: '#ccc',
                  borderRadius: 10,
                  alignItems: 'center',
                  backgroundColor: '#fff',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical:8
                }}>
                <Text style={{fontFamily: Fonts.Regular, fontSize: 11}}>
                  {endFormattedDate || 'End Date'}
                </Text>
                <Icon name="calendar-today" size={16} color="#555" />
              </TouchableOpacity>
            </View>


        </View>
          <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                         <Dropdown
                           style={{
                             height: 35,
                             borderColor: "#ccc",
                             borderWidth: 1,
                             borderRadius: 8,
                             paddingHorizontal: 10,
                             marginTop: 6,
                             backgroundColor: "#fff",
                             width:'49%'
                           }}
                           data={CategoryOptions}
                           labelField="label"
                           valueField="value"
                           placeholder="Select Category"
                           autoScroll={false}
                           placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 12 }}
                           selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 12 }}
                           value={Category}
                           onChange={(item) => setCategory(item.value)}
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
                      <Dropdown
                        style={{
                          height: 35,
                          borderColor:  "#ccc",
                          borderWidth: 1,
                          borderRadius: 8,
                          paddingHorizontal: 10,
                          backgroundColor: "#fff",
                          marginTop: 6,
                          width:'49%'
                        }}
                        data={StaffNameOption}
                        labelField="label"
                        valueField="value"
                        search={true}
                        autoScroll={false}
                        searchPlaceholder="Search studio name"
                        inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
                        placeholder="Select studio Name"
                        placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 12 }}
                        selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 12 }}
                        value={StaffName}
                        onChange={(item) => {
                            SetStaffName(item.value);   // store ID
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
      </View>

      {/* Show Picker only when needed */}
      {showPicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="default"
          onChange={onStartChange}
        />
      )}

      {showEndPicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="default"
          onChange={onEndChange}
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
              <FlatList
                  data={filteredList}
                  keyExtractor={(item, index) => `${item.job_id}-${item.work_type_id}-${index}`}
                  renderItem={renderItem}
                  ListHeaderComponent={renderHeader}
                  contentContainerStyle={styles.tableContainer}
                />
            </ScrollView>
          )}
        </View>
      )}

      {/* <View style={{justifyContent: 'flex-end', margin: 10}}>
        <MyButton
          btnname={'Add Expense'}
          btnwidth={200}
          textcolor={Colors.btntext}
          fontfamily={Fonts.Bold}
          fontsize={14}
          runFunc={() => navigation.navigate('AddExpense')}
        />
      </View> */}
      <DeleteConfirmModal
        visible={showDeleteModal}
        title="Confirm Delete"
        message={`Are you sure you want to delete ${staffToDelete?.title}?`}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
        <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
        onPress={() => setModalVisible(false)}
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View
          onStartShouldSetResponder={() => true}
            style={{
              width: '90%',
              backgroundColor: '#fff',
              padding: 20,
              borderRadius: 10,
            }}
          >
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 15, textAlign: 'center' }}>
              Record Details
            </Text>
      
            {selectedRecord && (
              <View style={{}}>
                {[
                  ['Job Type', selectedRecord.type],
                  ['Couple Name', selectedRecord.couple_name],
                  ['Studio Name', selectedRecord.studio_name],
                  ['Job Receiving Date', selectedRecord.job_receliving_date],
                  ['Job Deliver Date', selectedRecord.job_deliver_date],
                  ['Description', selectedRecord.description],
                  ['WhatsApp Number', selectedRecord.whatsapp_number],
                  ['Alternative Number', selectedRecord.alternative_number],
                  ['Email', selectedRecord.email],
                  ['Studio Address', selectedRecord.studio_address],
                  ['Reference By', selectedRecord.reference_by],
                  ['Instagram ID', selectedRecord.instagram_id],
                  ['Row Data Copy Location', selectedRecord.row_data_copy_location],
                  ['Reminder Date', selectedRecord.reminder_date],
                  ['Status', selectedRecord.status],
                  ['Entry Date', selectedRecord.entry_date],
                ].map(([label, value], index) => (
                  <View
                    key={index}
                    style={{
                      flexDirection: 'row',
                      marginBottom: 8,
                      alignItems: 'flex-start',
                    }}
                  >
                    <Text
                      style={{
                        width: 130,
                        fontWeight: 'bold',
                        fontSize: 13,
                        color: '#333',
                      }}
                    >
                      {label}:
                    </Text>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 12,
                        color: '#555',
                      }}
                    >
                      {value || '-'}
                    </Text>
                  </View>
                ))}
              </View>
            )}
      
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={{
                marginTop: 20,
                alignSelf: 'center',
                backgroundColor: '#007bff',
                paddingVertical: 10,
                paddingHorizontal: 25,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 14 }}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      
    </View>
  );
};

export default JobReport;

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
