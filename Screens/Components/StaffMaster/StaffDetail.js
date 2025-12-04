import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import React, {useState} from 'react';
import Header from '../Commoncomponent/Header';
import {Fonts, Colors, API} from '../Commoncomponent/Constants';
import Feather from 'react-native-vector-icons/Feather';
import {useFocusEffect} from '@react-navigation/native';

const StaffDetail = ({navigation, route}) => {
  const {staffid} = route.params || {};
  const [staff, setStaff] = useState(null);
  const [mainLoading, setMainloading] = useState(false);

  const staffdetail = async () => {
    setMainloading(true);
    const url = API.detail_staff;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        staff_master_id: staffid,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      setStaff(result.payload[0]);
    } else {
      console.log('error while listing Staff details');
    }
    setMainloading(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      staffdetail();
    }, [staffid]),
  );

  const deletestaff = async staffid => {
    try {
      setMainloading(true);
      const response = await fetch(API.delete_staff, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({staff_master_id: staffid}),
      });
      const result = await response.json();
      if (result.code == 200) {
        navigation.goBack();
      } else {
        console.log('Failed to delete staff.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setMainloading(false);
    }
  };

  if (mainLoading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color={Colors.appcolor} />
      </View>
    );
  }
  
  if (staff) {
    return (
      <View style={{flex: 1}}>
        <Header headername={staff.staff_master_name} />

        <View style={{flex: 1, marginBottom: 10}}>
          <ScrollView keyboardShouldPersistTaps="handled">
            {/* Detail Fields */}
            <InfoCard label="Staff Name" value={staff.staff_master_name} />

            <View style={styles.row}>
              <InfoCard
                label="Staff Mobile"
                value={staff.staff_master_mobile}
                half
              />
              <InfoCard
                label="Another Mobile"
                value={staff.staff_another_mobile}
                half
              />
            </View>

            <InfoCard label="Address" value={staff.staff_master_address} />
            <InfoCard label="Hobby" value={staff.staff_master_hobby} />
            <InfoCard label="Category" value={staff.product_name} />

            <View style={styles.row}>
              <InfoCard label="Rate" value={staff.staff_master_rate} half />
              <InfoCard
                label="Opening Balance"
                value={staff.opening_balance}
                half
              />
            </View>

            <InfoCard
              label="Camera Kit"
              value={staff.staff_master_camera_kit}
            />
            <InfoCard label="Staff Type" value={staff.staff_master_type} />

            {/* Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('StaffAdd', {staffid: staffid});
                }}
                style={styles.editBtn}>
                <Feather name="edit" size={20} color={Colors.ICON} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    'Confirm Delete',
                    `Are you sure you want to delete ${staff.staff_master_name}?`,
                    [
                      {text: 'Cancel', style: 'cancel'},
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => deletestaff(staffid),
                      },
                    ],
                  );
                }}
                style={styles.deleteBtn}>
                <Feather name="trash-2" size={20} color="red" />
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    );
  }
};

const InfoCard = ({label, value, half = false}) => (
  <View style={[styles.infoCard, half && {flex: 1}]}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

export default StaffDetail;

const styles = StyleSheet.create({
  imageContainer: {
    alignItems: 'center',
    marginBottom: 0,
    padding: 10,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 10,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconRow: {
    marginBottom: 10,
    paddingTop: 15,
  },
  iconButton: {
    // backgroundColor: '#f5f5f5',
    padding: 2,
    borderRadius: 12,
    flexDirection: 'row',
    // gap: 5
  },
  iconWithText: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 5,
    marginRight: 10,
  },

  iconLabel: {
    fontSize: 12,
    color: Colors.text,
    fontFamily: Fonts.Regular,
  },
  infoCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
    marginHorizontal: 8,
  },
  label: {
    fontSize: 13,
    color: '#999',
    fontFamily: Fonts.Medium,
  },
  value: {
    fontSize: 14,
    color: '#000',
    marginTop: 4,
    fontFamily: Fonts.Semibold,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  editBtn: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    flex: 1,
    marginRight: 5,
    marginLeft: 10,
    alignItems: 'center',
  },
  deleteBtn: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    flex: 1,
    marginLeft: 5,
    marginRight: 10,
    alignItems: 'center',
  },
});
