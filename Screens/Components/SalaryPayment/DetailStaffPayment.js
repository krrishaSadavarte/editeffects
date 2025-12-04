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
import React, {useState} from 'react';
import MyButton from '../Commoncomponent/MyButton';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import {useFocusEffect} from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {Dropdown} from 'react-native-element-dropdown';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';

const DetailStaffPayment = ({navigation,route}) => {
  const {staffId} = route.params || '';
  const [mainloading, setMainloading] = useState(false);
  const [DetailStaffPayment, setDetailStaffPayment] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [selectedStaff, setselectedStaff] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [StaffNameOption , SetStaffNameOption] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [Category, setCategory] = useState(null);
  const CategoryOptions = [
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

  const listStaffName = async() => {
      const url = API.list_studio;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Category': 'application/json',
        },
        body: JSON.stringify({ }),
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
        }, [])
      );

  const DetailStaffPaymentData = async () => {
    setMainloading(true);
    const url = API.detail_staff_salary;
    console.log('staff id',staffId,Category);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        staff_id: staffId,
        month: Category,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
    setMainloading(false);
      setDetailStaffPayment(result.payload[0].jobs);
      setFilteredList(result.payload);
    } else {
    setMainloading(false);
      setDetailStaffPayment([]);
      setFilteredList([]);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      if(staffId){
        DetailStaffPaymentData();
      }
      setselectedStaff(null);
    }, [Category,staffId]),
  );

  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_expense, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({staff_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setselectedStaff(null);
        DetailStaffPaymentData();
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
      deletestaff(staffToDelete.staff_id); // ✅ call API
    }
    setShowDeleteModal(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const renderItem = ({ item, index }) => (
    <View
      key={item}
      style={[
        styles.row,
        selectedStaff == item && {
          backgroundColor: '#fef3cd',
          borderColor: Colors.appcolor,
          borderWidth: 1.5,
        },
      ]}>
      <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
      <Text style={[styles.cell, { width: 100 }]}>{item.job_amount}</Text>
      <Text style={[styles.cell, { width: 150 }]}>{item.studio_name}</Text>
      <Text style={[styles.cell, { width: 190 }]}>{item.couple_name}</Text>
      <Text style={[styles.cell, { width: 180 }]}>{item.description}</Text>
      <Text style={[styles.cell, { width: 120 }]}>{item.job_done_date}</Text>
      <View style={{width: 80, borderRightWidth: 1, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
      <TouchableOpacity onPress={() => {setSelectedRecord(item);setModalVisible(true);}} style={{backgroundColor:'blue',paddingVertical:5,paddingHorizontal:0,marginHorizontal:7,borderRadius:6}}>
        <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:'white'}}>View</Text>
      </TouchableOpacity>
        </View>
    </View>
  );

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow]}>
      <Text style={[styles.cell, styles.headerText, { width: 50 }]}>Sr No.</Text>
      <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Job Amount</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Studio Name</Text>
      <Text style={[styles.cell, styles.headerText, { width: 190 }]}>Couple Name</Text>
      <Text style={[styles.cell, styles.headerText, { width: 180 }]}>Description</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Job Done Date</Text>
      <Text style={[styles.cell, styles.headerText, { width: 80 }]}>Action</Text>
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
           {filteredList[0]?.staff_name}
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
       <View style={{flexDirection:'row',justifyContent:'space-between',marginHorizontal:10,marginTop:10}}>
                    <TouchableOpacity style={{borderWidth:0.9,paddingHorizontal:2,backgroundColor:'white',borderRadius:8,width:'32%',height:'auto'}}>
                        <Text style={{fontSize: 13,fontFamily: Fonts.Medium,textAlign:'center'}}>Job Amount</Text>
                        <Text style={{fontSize: 13,fontFamily: Fonts.Medium,textAlign:'center'}}>{filteredList[0]?.job_amount || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{borderWidth:0.9,paddingHorizontal:1,backgroundColor:'white',borderRadius:8,width:'34%',height:'auto'}}>
                        <Text style={{fontSize: 13,fontFamily: Fonts.Medium,textAlign:'center'}}>Amount Received</Text>
                        <Text style={{fontSize: 13,fontFamily: Fonts.Medium,textAlign:'center'}}>{filteredList[0]?.amount_received || 0}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{borderWidth:0.9,paddingHorizontal:2,backgroundColor:'white',borderRadius:8,width:'32%',height:'auto'}}>
                        <Text style={{fontSize: 13,fontFamily: Fonts.Medium,textAlign:'center'}}>Amount Pending</Text>
                        <Text style={{fontSize: 13,fontFamily: Fonts.Medium,textAlign:'center'}}>{filteredList[0]?.amount_pending || 0}</Text>
                    </TouchableOpacity>
                </View>
      <View style={{margin: 10}}>
          <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
                <Dropdown
                    style={{
                                height: 35,
                                borderColor: "#ccc",
                                borderWidth: 1,
                                borderRadius: 8,
                                paddingHorizontal: 10,
                                marginTop: 6,
                                backgroundColor: "#fff",
                                width:'99%'
                            }}
                            data={CategoryOptions}
                            autoScroll={false}
                            labelField="label"
                            valueField="value"
                            placeholder="Select Month"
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
              </View>
      </View>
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
            <View>
            <ScrollView horizontal>
              <FlatList
                  data={DetailStaffPayment}
                  keyExtractor={(item) => item.toString()}
                  renderItem={renderItem}
                  ListHeaderComponent={renderHeader}
                  contentContainerStyle={styles.tableContainer}
                />
            </ScrollView>
            </View>
          )}
        </View>
      )}

      <View style={{justifyContent: 'flex-end', margin: 10}}>
        <MyButton
          btnname={'View Salary'}
          btnwidth={200}
          textcolor={Colors.btntext}
          fontfamily={Fonts.Bold}
          fontsize={14}
          runFunc={() => navigation.navigate('ListSalary',{staff_id : staffId,staffname:filteredList[0]?.staff_name})}
        />
      </View>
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
                  ['Staff Name', filteredList[0]?.staff_name],
                  ['Studio Name', selectedRecord.studio_name],
                  ['Couple Name', selectedRecord.couple_name],
                  ['Work Type', ''],
                  ['Description', selectedRecord.description],
                  ['Work Amount', selectedRecord.job_amount],
                  ['Job Start Date', selectedRecord.job_start_date],
                  ['Job Deliver Date', selectedRecord.job_done_date],
                  ['Approx Complete Date', selectedRecord.job_complete_date],
                  ['Work Details', selectedRecord.work_detail],
                  ['PC No', selectedRecord.pc_no],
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

export default DetailStaffPayment;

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
    fontSize: 13,
    fontFamily: Fonts.Regular,
    color: '#000',
    borderRightWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 5,
    textAlignVertical: 'center', // for Android vertical align
    paddingVertical:2
  },
  headerText: {
    fontFamily: Fonts.Semibold,
  },
});