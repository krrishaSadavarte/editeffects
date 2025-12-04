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
} from 'react-native';
import React, {useEffect, useState} from 'react';
import MyButton from '../Commoncomponent/MyButton';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import {useFocusEffect} from '@react-navigation/native';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Packagelist = ({navigation}) => {
  const [mainloading, setMainloading] = useState(false);
  const [packagelist, setpackagelist] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filteredList, setFilteredList] = useState([]);
  const [selectedPackage, setselectedPackage] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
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

  const listpackage = async () => {
    setMainloading(true);
    const url = API.list_studio;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        financial_start_date: financialYearData.startDate,
        financial_end_date: financialYearData.endDate,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      setpackagelist(result.payload);
      setFilteredList(result.payload);
    } else {
      console.log('error while listing package');
    }
    setMainloading(false);
  };

  const handleSearch = text => {
    setSearchText(text);
    const filtered = packagelist.filter(item =>
      item.studio_name.toLowerCase().includes(text.toLowerCase()),
    );
    setFilteredList(filtered);
  };

  useFocusEffect(
    React.useCallback(() => {
      listpackage();
      setselectedPackage(null);
    }, [financialYearData]),
  );

  const deletepackage = async packageid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_studio, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({studio_id: packageid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        setselectedPackage(null);
        listpackage();
      } else {
        console.log('Failed to delete package.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setMainloading(false);
    }
  };

  const handleConfirmDelete = () => {
    if (selectedPackage) {
      deletepackage(selectedPackage.studio_id); // call API
    }
    setShowDeleteModal(false); // close modal
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };
 const handleStatusChange = async (currentStatus, studio_id) => {
  try {
    setMainloading(true);

    // Decide new status
    const newStatus = currentStatus === "Active" ? "Deactive" : "Active";

    const response = await fetch(API.update_studio_status, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        studio_id: studio_id,
        action: newStatus,
      }),
    });

    const result = await response.json();
    if (result.code == 200) {
      listpackage(); // refresh list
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
    <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Studio Name</Text>
    <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Contact No</Text>
    <Text style={[styles.cell, styles.headerText, { width: 130 }]}>Alternative No</Text>
    <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Code</Text>
    <Text style={[styles.cell, styles.headerText, { width: 200 }]}>Email</Text>
    <Text style={[styles.cell, styles.headerText, { width: 200 }]}>Address</Text>
    <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Instagram Id</Text>
    <Text style={[styles.cell, styles.headerText, { width: 150 }]}>Reference By</Text>
    <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Date</Text>
    <Text style={[styles.cell, styles.headerText, { width: 100 }]}>Status</Text>
  </View>
);

// ✅ Table Row
const renderPackage = ({ item, index }) => (
  <View
    style={[
      styles.row,
      selectedPackage?.studio_id === item.studio_id && {
        backgroundColor: '#fef3cd',
        borderColor: Colors.appcolor,
        borderWidth: 1.5,
      },
    ]}
  >
    <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>

    {/* Studio Name */}
    <Text style={[styles.cell, { width: 150 }]}>{item.studio_name}</Text>

    {/* Contact No */}
    <TouchableOpacity
      style={[styles.cell, { width: 120 }]}
      onPress={() => Linking.openURL(`tel:${item.whatsapp_number}`)}
    >
      <Text style={{ fontSize: 12, fontFamily: Fonts.Regular, color: '#000', textAlign: 'center' }}>
        {item.whatsapp_number}
      </Text>
    </TouchableOpacity>

    {/* Alternative No */}
    <Text style={[styles.cell, { width: 130 }]}>{item.alternative_number}</Text>

    {/* Code */}
    <Text style={[styles.cell, { width: 100 }]}>{item.code}</Text>

    {/* Email */}
    <Text style={[styles.cell, { width: 200 }]}>{item.studio_email}</Text>

    {/* Address */}
    <Text style={[styles.cell, { width: 200 }]} numberOfLines={1}>
      {item.studio_address}
    </Text>

    {/* Instagram Id */}
    <Text style={[styles.cell, { width: 150 }]}>{item.instagram_id}</Text>

    {/* Reference By */}
    <Text style={[styles.cell, { width: 150 }]}>{item.studio_reference}</Text>

    {/* Date */}
    <Text style={[styles.cell, { width: 100 }]}>
      {item.entry_date?.split(' ')[0].replace(/-/g, '/')}
    </Text>

    {/* Status */}
    <View style={[styles.cell, { width: 100, justifyContent: 'center', alignItems: 'center' }]}>
      <TouchableOpacity
        style={{
          backgroundColor: item.status === 'Active' ? 'green' : 'red',
          paddingVertical: 5,
          paddingHorizontal: 6,
          borderRadius: 6,
        }}
        onPress={() => handleStatusChange(item.status, item.studio_id)}
      >
        <Text style={{ fontSize: 12, fontFamily: Fonts.Regular, color: '#fff', textTransform: 'capitalize' }}>
          {item.status}
        </Text>
      </TouchableOpacity>
    </View>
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
            {'Studio List'}
          </Text>
          {selectedPackage ? (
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
                  setselectedPackage(null);
                  navigation.navigate('PackageAdd', {
                    packageId: selectedPackage.studio_id,
                  });
                }}
                style={{backgroundColor: Colors.appcolor, borderRadius: 10}}>
                <Feather name="edit" size={20} color={Colors.ICON} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setselectedPackage(selectedPackage); // store the package you want to delete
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
          placeholder="Search by studio name"
          style={{
            flex: 1,
            borderRadius: 12,
            height: 45,
            fontSize: 14,
            fontFamily: Fonts.Regular,
            color: '#000',
          }}
          placeholderTextColor={Colors.PLACEHOLDER}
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
              No package Found
            </Text>
          ) : (
            <ScrollView horizontal>
            <FlatList
              keyboardShouldPersistTaps="handled"
              data={filteredList}
              keyExtractor={(item,index) => item.studio_id}
               ListHeaderComponent={renderHeader}
               renderItem={renderPackage}
            />
            </ScrollView>
          )}
        </View>
      )}

      <View style={{justifyContent: 'flex-end', margin: 10}}>
        <MyButton
          btnname={'Add Studio'}
          btnwidth={200}
          textcolor={Colors.btntext}
          fontfamily={Fonts.Bold}
          fontsize={14}
          runFunc={() => navigation.navigate('PackageAdd', {packageId: null})}
        />
      </View>
      <DeleteConfirmModal
        visible={showDeleteModal}
        title="Confirm Delete"
        message={`Are you sure you want to delete ${selectedPackage?.studio_name}?`}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
};

export default Packagelist;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 3,
    padding: 12,
    borderRadius: 12,
    // alignItems: 'center',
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
