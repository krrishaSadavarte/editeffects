import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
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

const ListJobPayment = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [ListJobPayment, setListJobPayment] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [selectedStaff, setselectedStaff] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [StaffNameOption , SetStaffNameOption] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [StaffName , SetStaffName] = useState(null);
  const [Category, setCategory] = useState(null);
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
           ListJobPaymentData();
           listStaffName();
        }, [financialYearData])
      );
  const ListJobPaymentData = async () => {
    setMainloading(true);
    console.log('red',Category);
    const url = API.list_job_payment;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        studio_id: Category,
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    console.log('redk', result.payload);
    if (result.code == 200) {
      console.log('red', result.payload);
      setListJobPayment(result.payload);
      setFilteredList(result.payload);
    } else {
      setListJobPayment([]);
      setFilteredList([]);
    }
    setMainloading(false);
  };
  // useFocusEffect(
  //   React.useCallback(() => {
  //     ListJobPaymentData();
  //     setselectedStaff(null);
  //   }, [startFormattedDate, endFormattedDate, Category,StaffName]),
  // );

  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_expense, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({studio_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setselectedStaff(null);
        ListJobPaymentData();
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
      deletestaff(staffToDelete.studio_id); // ✅ call API
    }
    setShowDeleteModal(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const renderItem = ({ item, index }) => (
    <View
      key={item.studio_id}
      style={[
        styles.row,
        selectedStaff?.studio_id == item.studio_id && {
          backgroundColor: '#fef3cd',
          borderColor: Colors.appcolor,
          borderWidth: 1.5,
        },
      ]}>
      <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
      <Text style={[styles.cell, { width: 180 }]}>{item.studio_name}</Text>
      <Text style={[styles.cell, { width: 100 }]}>{item.job_amount}</Text>
      <Text style={[styles.cell, { width: 100 }]}>{item.amount_received}</Text>
      <Text style={[styles.cell, { width: 100 }]}>{item.amount_pending}</Text>\
      <Text style={[styles.cell, { width: 100 }]}>{item.messing}</Text>
      <View style={{width: 80, borderRightWidth: 0, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
        <TouchableOpacity onPress={() => {navigation.navigate('DetailJobPayment',{staffId:item.studio_id})}} style={{backgroundColor:'blue',paddingVertical:5 ,marginHorizontal:6,borderRadius:6}}>
            <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:'white'}}>Detail</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

   const totals = filteredList.reduce(
  (acc, item) => {
    acc.job_amount += Number(item.job_amount) || 0;
    acc.amount_received += Number(item.amount_received) || 0;
    acc.amount_pending += Number(item.amount_pending) || 0;
    acc.wedding_amount += Number(item.wedding_amount) || 0;
    acc.pre_wedding_amount += Number(item.pre_wedding_amount) || 0;
    acc.opening_balance += Number(item.opening_balance) || 0;
    return acc;
  },
  {
    job_amount: 0,
    amount_received: 0,
    amount_pending: 0,
    wedding_amount: 0,
    pre_wedding_amount: 0,
    opening_balance: 0,
  }
);


    // Footer Row
    const renderFooter = () => (
    <View style={[styles.row, { backgroundColor: '#f1f1f1',marginBottom:20 }]}>
        <Text style={[styles.cell, { width: 50 }]}></Text>
        <Text style={[styles.cell, { width: 180, fontWeight: 'bold' }]}>
        Total
        </Text>
        <Text style={[styles.cell, { width: 100, fontWeight: 'bold' }]}>
        {totals.job_amount}
        </Text>
        <Text style={[styles.cell, { width: 100, fontWeight: 'bold' }]}>
        {totals.amount_received}
        </Text>
        <Text style={[styles.cell, { width: 100, fontWeight: 'bold' }]}>
        {totals.amount_pending}
        </Text>
        <View
        style={{
            width: 80,
            borderRightWidth: 1,
            borderColor: '#ccc',
            paddingVertical: 3,
            justifyContent: 'center',
        }}
        />
    </View>
    );

  const renderHeader = () => (
    <View style={[styles.row, styles.headerRow]}>
      <Text style={[styles.cell, styles.headerText, { width: 50 }]}>Sr No.</Text>
      <Text style={[styles.cell, styles.headerText, { width: 180 }]}>Studio Name</Text>
      <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Job Amount</Text>
      <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Amount Received</Text>
      <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Amount Pending</Text>
      <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Entry Messing</Text>
      <Text style={[styles.cell, styles.headerText, { width: 80 , borderRightWidth: 0}]}>Action</Text>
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
            {'Job Payment'}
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
      <View>
    <ScrollView horizontal>
        <View style={{marginTop:10,marginHorizontal:5,flexDirection:'row',justifyContent:'space-between',gap:5}}>
            <TouchableOpacity style={{backgroundColor:'white',borderWidth:1,borderRadius:7,padding:2,alignItems:'center',paddingHorizontal:5}}>
                <Text style={{fontFamily:Fonts.Regular,fontSize:12,color:'black'}}>Job Amount</Text>
                <Text style={{fontFamily:Fonts.Medium,fontSize:12,color:'black'}}>₹ {totals.job_amount}</Text>
            </TouchableOpacity>
              {/* <TouchableOpacity style={{backgroundColor:'white',borderWidth:1,borderRadius:7,padding:2,alignItems:'center',paddingHorizontal:5}}>
                <Text style={{fontFamily:Fonts.Regular,fontSize:12,color:'black'}}>Wedding Amount</Text>
                <Text style={{fontFamily:Fonts.Medium,fontSize:12,color:'black'}}>₹ {totals.wedding_amount}</Text>
            </TouchableOpacity>
              <TouchableOpacity style={{backgroundColor:'white',borderWidth:1,borderRadius:7,padding:2,alignItems:'center',paddingHorizontal:5}}>
                <Text style={{fontFamily:Fonts.Regular,fontSize:12,color:'black'}}>Pre Wedding Amount</Text>
                <Text style={{fontFamily:Fonts.Medium,fontSize:12,color:'black'}}>₹ {totals.pre_wedding_amount}</Text>
            </TouchableOpacity>
              <TouchableOpacity style={{backgroundColor:'white',borderWidth:1,borderRadius:7,padding:2,alignItems:'center',paddingHorizontal:5}}>
                <Text style={{fontFamily:Fonts.Regular,fontSize:12,color:'black'}}>Opening Balance</Text>
                <Text style={{fontFamily:Fonts.Medium,fontSize:12,color:'black'}}>₹ {totals.opening_balance}</Text>
            </TouchableOpacity> */}
        </View>
        <View style={{marginTop:10,marginHorizontal:5,flexDirection:'row',justifyContent:'space-between',gap:5}}>
            <TouchableOpacity style={{backgroundColor:'white',borderWidth:1,borderRadius:7,padding:2,alignItems:'center',paddingHorizontal:5}}>
                <Text style={{fontFamily:Fonts.Regular,fontSize:12,color:'black'}}>Amount Received</Text>
                <Text style={{fontFamily:Fonts.Medium,fontSize:12,color:'black'}}>₹ {totals.amount_received}</Text>
            </TouchableOpacity>
              <TouchableOpacity style={{backgroundColor:'white',borderWidth:1,borderRadius:7,padding:2,alignItems:'center',paddingHorizontal:5}}>
                <Text style={{fontFamily:Fonts.Regular,fontSize:12,color:'black'}}>Amount Pending</Text>
                <Text style={{fontFamily:Fonts.Medium,fontSize:12,color:'black'}}>₹ {totals.amount_pending}</Text>
            </TouchableOpacity>
        </View>
    </ScrollView>
      </View>
      <View style={{margin: 10}}>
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
                                width:'99%'
                            }}
                            data={StaffNameOption}
                            labelField="label"
                            valueField="value"
                            placeholder="Select Studio"
                            search={true}
                            searchPlaceholder='Search here...'
                            searchPlaceholderTextColor='grey'
                            inputSearchStyle={{ fontFamily: Fonts.Medium, fontSize: 12}}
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
                  data={filteredList}
                  keyExtractor={(item) => item.studio_id.toString()}
                  renderItem={renderItem}
                  ListHeaderComponent={renderHeader}
                  ListFooterComponent={renderFooter}
                  contentContainerStyle={styles.tableContainer}
                />
            </ScrollView>
          )}
        </View>
      )}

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
                        fontSize: 12,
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

export default ListJobPayment;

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
    paddingVertical:2
  },
  headerText: {
    fontFamily: Fonts.Semibold,
  },
});
