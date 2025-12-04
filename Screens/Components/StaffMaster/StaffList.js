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
  findNodeHandle,
  UIManager,
  Modal,
  ScrollView,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import MyButton from '../Commoncomponent/MyButton';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import {useFocusEffect} from '@react-navigation/native';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StaffList = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [stafflist, setStafflist] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalPosition, setModalPosition] = useState({ top: 0, right: 0 });
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [Staff, setStaff] = useState(null);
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
  const listStaff = async () => {
    setMainloading(true);
    console.log('financialYearData.startDate',financialYearData.startDate,financialYearData.endDate);
    const url = API.list_staff;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      console.log('red', result.payload);
      setStafflist(result.payload);
      setFilteredList(result.payload);
    } else {
      console.log('error while listing Staff');
    }
    setMainloading(false);
  };

  const handleSearch = text => {
    setSearchText(text);
    const filtered = stafflist.filter(
      item =>
        item.staff_name.toLowerCase().includes(text.toLowerCase()) ||
        item.whatsapp_number.includes(text),
    );
    setFilteredList(filtered);
  };

  useFocusEffect(
    React.useCallback(() => {
      listStaff();
      setSelectedStaff(null);
    }, [financialYearData]),
  );

  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_staff, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({staff_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setSelectedStaff(null);
        listStaff();
      } else {
        console.log('Failed to delete staff.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setMainloading(false);
    }
  };
 const handleStatusChange = async (currentStatus, staffid) => {
  try {
    setMainloading(true);

    // Decide new status
    const newStatus = currentStatus === "Active" ? "Deactive" : "Active";

    const response = await fetch(API.update_staff_status, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        staff_id: staffid,
        action: newStatus,
      }),
    });

    const result = await response.json();
    if (result.code == 200) {
      listStaff(); // refresh list
    } else {
      console.log("Failed to update staff status.");
    }
  } catch (err) {
    console.error("Status update error:", err);
  } finally {
    setMainloading(false);
  }
};

// ✅ Table Header
const renderHeader = () => (
  <View style={[styles.row, styles.headerRow]}>
    <Text style={[styles.cell, styles.headerText, { width: 50 }]}>Sr.No</Text>
    <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Name</Text>
    <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Contact</Text>
    <Text style={[styles.cell, styles.headerText, { width: 200 }]}>Email</Text>
    <Text style={[styles.cell, styles.headerText, { width: 200 }]}>Address</Text>
    <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Status</Text>
    <Text style={[styles.cell, styles.headerText, { width: 60 }]}>Menu</Text>
  </View>
);

// ✅ Table Rows
const renderItem = ({ item ,index}) => (
  <View
    style={[
      styles.row,
      selectedStaff?.staff_id === item.staff_id && {
        backgroundColor: '#fef3cd',
        borderColor: Colors.appcolor,
        borderWidth: 1.5,
      },
    ]}
  >
    <Text style={[styles.cell, { width: 50 }]}>{index + 1 }</Text>

    {/* Name */}
    <Text style={[styles.cell, { width: 100 }]}>{item.staff_name}</Text>

    {/* Contact */}
    <TouchableOpacity
      style={[styles.cell, { width: 120 }]}
      onPress={() => Linking.openURL(`tel:${item.whatsapp_number}`)}
    >
      <Text style={{ fontSize: 12, fontFamily: Fonts.Regular, color: '#000', textAlign: 'center' }}>
        {item.whatsapp_number}
      </Text>
    </TouchableOpacity>

    {/* Email */}
    <Text style={[styles.cell, { width: 200 }]}>{item.email}</Text>

    {/* Address */}
    <Text style={[styles.cell, { width: 200 }]} numberOfLines={1}>
      {item.address}
    </Text>

    {/* Status */}
    <View style={[styles.cell,{ width: 100, justifyContent: 'center', alignItems: 'center' }]}>
      <TouchableOpacity
        style={{
          backgroundColor: item.status === 'Active' ? 'green' : 'red',
          paddingVertical: 5,
          paddingHorizontal: 6,
          borderRadius: 6,
        }}
        onPress={() => handleStatusChange(item.status, item.staff_id)}
      >
        <Text style={{ fontSize: 12, fontFamily: Fonts.Regular, color: '#fff' }}>
          {item.status}
        </Text>
      </TouchableOpacity>
    </View>

    {/* Menu */}
    <View style={{ width: 60, justifyContent: 'center', alignItems: 'center' }}>
      <TouchableOpacity
        onPress={(e) => {
          const { pageX, pageY } = e.nativeEvent;
          openMenu(item, pageX, pageY);
        }}
      >
        <Entypo name="dots-three-vertical" size={16} color="black" />
      </TouchableOpacity>
    </View>
  </View>
);
const handleConfirmDelete = () => {
  deletestaff(selectedStaff.staff_id);  // call your API
  setShowDeleteModal(false);
};

const handleCancelDelete = () => {
  setShowDeleteModal(false);
};
 const openMenu = (item, x, y) => {
        setStaff(item);
        setModalPosition({ top: y - 9, left: x - 120 });
        setModalVisible(true);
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
            {'Staff List'}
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
                  setSelectedStaff(null);
                  navigation.navigate('StaffAdd', {
                    staffid: selectedStaff.staff_id,
                  });
                }}
                style={{backgroundColor: Colors.appcolor, borderRadius: 10}}>
                <Feather name="edit" size={20} color={Colors.ICON} />
              </TouchableOpacity>

              <TouchableOpacity
               onPress={() => {
                  setSelectedStaff(selectedStaff);   // store current staff
                  setShowDeleteModal(true);  // open modal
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
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 10,
          paddingVertical: 0,
          margin: 10,
          borderWidth: 1,
          borderColor: '#ccc',
          backgroundColor: Colors.inputtextbgc,
          borderRadius: 20,
        }}>
        <Feather
          name="search"
          size={20}
          color={Colors.PLACEHOLDER}
          style={{marginRight: 8}}
        />
        <TextInput
          value={searchText}
          onChangeText={handleSearch}
          placeholder="Search by name or mobile"
          style={{
            borderRadius: 12,
            height: 45,
            fontSize: 12,
            fontFamily: Fonts.Regular,
            color: '#000',
            flex: 1,
          }}
          placeholderTextColor={Colors.PLACEHOLDER}
        />
      </View>
     <Modal transparent visible={modalVisible} animationType="fade">
        <TouchableOpacity
        style={styles.overlay} 
          onPress={() => setModalVisible(false)} // close when tapped outside
          activeOpacity={1}
        >
          <TouchableOpacity  onPress={() => {
              navigation.navigate('StaffSalary', { data: Staff });
              setModalVisible(false);
            }} style={[styles.modalBox, { top: modalPosition.top, left: modalPosition.left }]}>
            <Text style={styles.item}>
            Manage Salary
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  keyExtractor={(item ,index) => item.staff_id.toString()}
  ListHeaderComponent={renderHeader}
  renderItem={renderItem}
  keyboardShouldPersistTaps="handled"
/>

 </ScrollView>


          )}
        </View>
      )}

      <View style={{justifyContent: 'flex-end', margin: 10}}>
        <MyButton
          btnname={'Add Staff'}
          btnwidth={200}
          textcolor={Colors.btntext}
          fontfamily={Fonts.Bold}
          fontsize={14}
          runFunc={() => navigation.navigate('StaffAdd')}
        />
      </View>
      
      <DeleteConfirmModal
        visible={showDeleteModal}
        title="Confirm Delete"
        message={`Are you sure you want to delete ${selectedStaff?.staff_name} staff?`}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
};

export default StaffList;

const styles = StyleSheet.create({
  card: {
  flexDirection: 'row',
  backgroundColor: '#fff',
  marginHorizontal: 10,
  marginVertical: 3,
  padding: 12,
  borderRadius: 12,
  alignItems: 'flex-start', // don't force center alignment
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
  },
  name: {
    fontSize: 12,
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
  justifyContent: 'space-between',
  alignItems: 'flex-end',
  marginLeft: 10,
},
icons: {
  marginVertical: 5,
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
  overlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.3)", // dim background
  },
  modalBox: {
    position: "absolute",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  item: {
    paddingVertical: 0,
    fontSize: 12,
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
