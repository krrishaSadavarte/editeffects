import {StyleSheet,Text,TouchableOpacity,View,ActivityIndicator,FlatList,StatusBar,ScrollView,Modal,} from 'react-native';
import React, {useEffect, useState} from 'react';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Feather from 'react-native-vector-icons/Feather';
import {useFocusEffect} from '@react-navigation/native';
import {Dropdown} from 'react-native-element-dropdown';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const StaffReport = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [StaffReport, setStaffReport] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filteredList, setFilteredList] = useState([]);
  const [selectedStaff, setselectedStaff] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [StaffNameOption , SetStaffNameOption] = useState([]);
  const [StaffName , SetStaffName] = useState(null);
  const [Category, setCategory] = useState(null);
  const [financialYearData, setFinancialYearData] = useState(null);
  const CategoryOptions = [
    { label: "All", value: " " },
    { label: "Wedding", value: "Wedding" },
    { label: "Pre Wedding", value: "Pre Wedding" },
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
  const listStaffName = async() => {
    const url = API.list_staff;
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
        label: item.staff_name, // what to display
        value: item.staff_id,   // what you store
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
  const StaffReportData = async () => {
    setMainloading(true);
    const url = API.staff_report;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Category': 'application/json',
      },
      body: JSON.stringify({
        staff_name_id: StaffName,
        category: Category,
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      setMainloading(false);
      setStaffReport(result.payload);
      setFilteredList(result.payload);
    } else {
        setMainloading(false);

      setStaffReport([]);
      setFilteredList([]);
    }
  };
  useFocusEffect(
    React.useCallback(() => {
      StaffReportData();
      setselectedStaff(null);
    }, [Category,StaffName,financialYearData]),
  );
  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_expense, {
        method: 'POST',
        headers: {
          'Content-Category': 'application/json',
        },
        body: JSON.stringify({work_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setselectedStaff(null);
        StaffReportData();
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
      deletestaff(staffToDelete.work_id); // ✅ call API
    }
    setShowDeleteModal(false);
  };
  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };
  const renderItem = ({ item, index }) => (
    <View
      style={{
        flexDirection: 'row',
        paddingVertical: 0,
        borderBottomWidth: 0.5,
        borderColor: '#ccc',
        backgroundColor:
          selectedStaff?.work_id === item.work_id ? '#fef3cd' : 'transparent',
        borderWidth: selectedStaff?.work_id === item.work_id ? 1.5 : 0,
        borderColor:
          selectedStaff?.work_id === item.work_id ? 'orange' : '#ccc',
      }}
    >
      <Text style={{ width: 50, paddingHorizontal: 6, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc', textAlign:'center',textAlignVertical: 'center',paddingVertical:3,fontFamily:Fonts.Regular}}>
        {index + 1}
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' , textAlign:'center',textAlignVertical: 'center',paddingVertical:3,fontFamily:Fonts.Regular,textTransform:'capitalize'}}>
        {item.staff_name}
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc', textAlign:'center',textAlignVertical: 'center',paddingVertical:3,fontFamily:Fonts.Regular ,textTransform:'capitalize'}}>
        {item.studio_name}
      </Text>
      <Text style={{ width: 100, paddingHorizontal: 6, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' , textAlign:'center',textAlignVertical: 'center',paddingVertical:3,fontFamily:Fonts.Regular,textTransform:'capitalize'}}>
        {item.category}
      </Text>
      <Text style={{ width: 150, paddingHorizontal: 6, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc', textAlign:'center',textAlignVertical: 'center' ,paddingVertical:3,fontFamily:Fonts.Regular,textTransform:'capitalize'}}>
        {item.couple_name}
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' , textAlign:'center',textAlignVertical: 'center',paddingVertical:3,fontFamily:Fonts.Regular,textTransform:'capitalize'}}>
        {item.work_type_name}
      </Text>
      <View style={{width: 120, borderRightWidth: 1, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
            <TouchableOpacity disabled style={{backgroundColor:item.status =='Pending'?'orange':item.status =='Work in Progress'?'#61dcf5':item.status =='Edit Done'?'#ceb3a1':item.status =='Client Sent'?'#ffd75e':item.status =='Changes'?'#738086':item.status =='Changes Done'?'#f6dbe2':item.status =='Job Done'?'#69b190':'red',paddingVertical:5,paddingHorizontal:12,marginHorizontal:12,borderRadius:6}}>
         <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:item.status =='Edit Done' || item.status =='Job Done'?'white':'black'}}>
            {item.status}
        </Text>
      </TouchableOpacity>
      </View>
       <View style={{width: 80, borderRightWidth: 1, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
            <TouchableOpacity onPress={() => {
                    setSelectedRecord(item);
                    setModalVisible(true);
                }} style={{backgroundColor:'blue',paddingVertical:5,paddingHorizontal:7,marginHorizontal:8,borderRadius:6}}>
         <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:'white'}}>
            View
        </Text>
      </TouchableOpacity>
      </View>
    </View>
  );
  const ListHeader = () => (
    <View
      style={{
        flexDirection: 'row',
        paddingVertical: 0,
        backgroundColor: '#e6e6e6',
        borderBottomWidth: 1,
        borderColor: '#ccc',
      }}
    >
      <Text style={{ width: 50, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' }}>
        Sr No.
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' ,textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize'}}>
        Staff Name
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' ,textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize'}}>
        Studio Name
      </Text>
      <Text style={{ width: 100, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' ,textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize'}}>
        Category
      </Text>
      <Text style={{ width: 150, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' ,textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize'}}>
        Couple Name
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize' }}>
        Work Type
      </Text>
      <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize' }}>
        Status
      </Text>
      <Text style={{ width: 70, paddingHorizontal: 6, fontSize: 12 ,textAlign:'center',textAlignVertical:'center' ,fontFamily:Fonts.Semibold,}}>
        Action
      </Text>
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
            {'Staff Report'}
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
                    staffid: selectedStaff.work_id,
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
      <View style={{margin: 10,flexDirection:'row',justifyContent:'space-between'}}>
                 <Dropdown
                   style={{
                     height: 40,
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
                  height: 40,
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
                searchPlaceholder="Search staff name"
                inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
                placeholder="Select Staff Name"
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
                <View style={{ padding: 10 }}>
                    <FlatList
                    data={filteredList}
                    keyExtractor={(item) => item.work_id.toString()}
                    renderItem={renderItem}
                    ListHeaderComponent={ListHeader}
                    />
                </View>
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

export default StaffReport;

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
    paddingVertical:5
  },
  headerText: {
    fontFamily: Fonts.Semibold,
  },
});
