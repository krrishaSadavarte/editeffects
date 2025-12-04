import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  ActivityIndicator,
  FlatList,
  StatusBar,
  ScrollView,
  Modal,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Feather from 'react-native-vector-icons/Feather';
import {useFocusEffect} from '@react-navigation/native';
import {Dropdown} from 'react-native-element-dropdown';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MonthReport = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [MonthReport, setMonthReport] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [selectedStaff, setselectedStaff] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [Category, setCategory] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [financialYearData, setFinancialYearData] = useState(null);
  const CategoryOptions = [
    { label: "All", value: " " },
    { label: "Wedding", value: "Wedding" },
    { label: "Pre-Wedding", value: "Pre Wedding" },
  ];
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
  const MonthReportData = async () => {
      setMainloading(true);
      const url = API.month_report;
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            search:searchText,
            category: Category,
            month: selectedMonth,
            financial_start_date: financialYearData.startDate || '',  // fallback empty string or a default date
            financial_end_date: financialYearData.endDate || '',
          }),
        });
        const result = await response.json();
        if (result.code == 200) {
          // ✅ Group data month-wise
          setMonthReport(result.payload);
          setFilteredList(result.payload);
        } else {
          setMonthReport([]);
          setFilteredList([]);
        }
      } catch (err) {
        console.error("Error fetching month report:", err);
      } finally {
        setMainloading(false);
      }
  };
  useFocusEffect(
    React.useCallback(() => {
      MonthReportData();
      // setselectedStaff(null);
    }, [searchText,selectedMonth,Category,financialYearData]),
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
        MonthReportData();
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
  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow]}>
      <Text style={[styles.cell, styles.headerText, { width: 50 }]}>Sr No.</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Couple Name	</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Job Description</Text>
      <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Category</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Studio Name</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Delivery Date</Text>
      <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Description</Text>
      <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Status</Text>
      <Text style={[styles.cell, styles.headerText, { width: 70 }]}>Action</Text>
    </View>
  );
  const renderItem = ({ item, index }) => (
    <View
      style={[
        styles.row,
        selectedStaff?.job_id == item.job_id && {
          backgroundColor: "#fef3cd",
          borderColor: Colors.appcolor,
          borderWidth: 1.5,
        },
      ]}
    >
      <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
      <Text style={[styles.cell, { width: 120 }]}>{item.couple_name}</Text>
      <Text style={[styles.cell, { width: 120 }]}>{item.description}</Text>
      <Text style={[styles.cell, { width: 100 }]}>{item.type}</Text>
      <Text style={[styles.cell, { width: 150 }]}>{item.studio_name}</Text>
      <Text style={[styles.cell, { width: 150 }]}>{item.job_deliver_date}</Text>
      <Text style={[styles.cell, { width: 150 }]}>{item.work_type_name}</Text>
      <Text style={[styles.cell, { width: 120 }]}>{item.job_status}</Text>
      <View style={{width: 70, borderRightWidth: 1, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
                  <TouchableOpacity disabled onPress={() => {
                          setSelectedRecord(item);
                          setModalVisible(true);
                      }} style={{backgroundColor:'blue',paddingVertical:5,paddingHorizontal:7,marginHorizontal:5,borderRadius:6}}>
               <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:'white'}}>
                  View
              </Text>
            </TouchableOpacity>
            </View>
    </View>
  );
  const renderMonthSection = ({ item }) => (
    <View style={{ marginBottom: 25 }}>
      {/* Month Heading */}
      <Text
        style={{
          fontSize: 16,
          fontWeight: "bold",
          marginVertical: 8,
          color: Colors.appcolor,
          marginStart:10  
        }}
      >
        {item.month} Report
      </Text>

      {/* Table */}
      <ScrollView horizontal>
        <FlatList
          data={item.records}
          keyExtractor={(rec) => rec.job_id.toString()}
          renderItem={renderItem}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.tableContainer}
        />
      </ScrollView>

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
            {'Month Report'}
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
        <TextInput
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Search couple/studio name"
        placeholderTextColor={'grey'}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 8,
          marginBottom: 10,
          color:'black',
          backgroundColor:'white'
        }}
      />
      <View
  style={{
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 0,
    paddingHorizontal: 5,
  }}
>
  {/* Month Dropdown */}
  <Dropdown
    style={{
      flex: 1,
      height: 45,
      borderColor: "#ccc",
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 5,
      backgroundColor: "white",
      marginRight: 6, // space between dropdowns
    }}
    placeholderStyle={{
      fontFamily: Fonts.Medium, fontSize: 12,marginStart:10
    }}
    selectedTextStyle={{
      fontFamily: Fonts.Medium, fontSize: 12
    }}
    itemTextStyle={{ fontSize: 14, color: "#000", paddingVertical: 0 }}
    containerStyle={{ borderRadius: 8, paddingVertical: 0 }}
    data={months}
    labelField="label"
    autoScroll={false}
    valueField="value"
    placeholder="Select Month"
    value={selectedMonth}
    onChange={(item) => setSelectedMonth(item.value)}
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

  {/* Category Dropdown */}
  <Dropdown
    style={{
      flex: 1,
      height: 45,
      borderColor: "#ccc",
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 10,
      backgroundColor: "#fff",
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
            <ScrollView horizontal>
              <FlatList
                data={filteredList} // [{month:"August", records:[...]}, {...}]
                keyExtractor={(rec, index) =>
    `${rec.job_id}-${rec.work_type_id}-${rec.staff_name_id}-${index}`
  }
                renderItem={renderMonthSection}
              />
            </ScrollView>
          )}
        </View>
      )}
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
            ['Staff Name', selectedRecord.staff_name],
            ['Studio Name', selectedRecord.studio_name],
            ['Couple Name', selectedRecord.couple_name],
            ['Work Type', selectedRecord.work_type_name],
            ['Description', selectedRecord.description],
            ['Work Amount', selectedRecord.work_amount],
            ['Job Start Date', selectedRecord.job_start_date],
            ['Approx Complete Date', selectedRecord.job_complete_date],
            ['Work Details', selectedRecord.work_detail],
            ['PC No', selectedRecord.pc_no],
            ['Status', selectedRecord.status],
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
                  fontSize: 14,
                  color: '#333',
                }}
              >
                {label}:
              </Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: 14,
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

export default MonthReport;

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
    fontSize: 12,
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
    borderTopWidth: 1,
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
    paddingVertical:5
  },
  headerText: {
    fontFamily: Fonts.Semibold,
  },
});
