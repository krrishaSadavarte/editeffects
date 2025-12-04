import { Alert, Animated, Image, Modal, StyleSheet, Text, TouchableOpacity, View, Easing } from 'react-native';
import React, { useRef, useState, useEffect } from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // ✅ CHANGE: Example icon pack
import Header from './Header';
import { Fonts } from './Constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import user from './user.png';

const DrawerNavigation = ({ navigation }) => {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState(null);
  const [username, setusername] = useState(null);
  const [financialYearData, setFinancialYearData] = useState(null);

  useEffect(() => {
    const getFinancialYear = async () => {
      try {
        const storedFY = await AsyncStorage.getItem('financialYear');
        const username = await AsyncStorage.getItem('username');
        if (storedFY || username) {
          setFinancialYearData(JSON.parse(storedFY));
          setusername(username);
        }
      } catch (err) {
        console.error('Error fetching financial year:', err);
      }
    };
    getFinancialYear();
  }, []);

  const handleToggleMenu = (menuTitle) => {
    setExpandedMenu((prev) => (prev === menuTitle ? null : menuTitle));
  };

  // ✅ Expandable Item
  const ExpandableMenuItem = ({ title, subItems, expanded, onToggle, navigation, icon,iconType }) => {
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const heightAnim = useRef(new Animated.Value(0)).current;
    const [shouldRender, setShouldRender] = useState(expanded);

   useEffect(() => {
  if (expanded) {
    setShouldRender(true);
  }

  Animated.parallel([
    Animated.timing(rotateAnim, {
      toValue: expanded ? 1 : 0,
      duration: expanded ? 250 : 500, // ✅ slower when closing
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }),
    Animated.timing(heightAnim, {
      toValue: expanded ? 1 : 0,
      duration: expanded ? 250 : 500, // ✅ slower when closing
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }),
  ]).start(() => {
    if (!expanded) {
      setShouldRender(false);
    }
  });
}, [expanded]);


    const rotateInterpolate = rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '90deg'],
    });

    const heightInterpolate = heightAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, subItems.length * 42],
    });

    return (
      <View style={{ marginBottom: 0 }}>
        {/* Main Category */}
        <TouchableOpacity
          onPress={() => onToggle(title)}
          style={{
            backgroundColor: '#fff',
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingVertical: 10,
            paddingHorizontal: 7,
            alignItems: 'center',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {icon &&
            (iconType == "ant" ? (
              <AntDesign name={icon} size={20} color="black" style={{ marginRight: 6 }} />
            ) : (
              <MaterialIcons name={icon} size={20} color="black" style={{ marginRight: 6 }} />
            ))}
            {/* ✅ Icon before title */}
            <Text style={{ fontSize: 16, fontFamily: Fonts.Regular }}>{title}</Text>
          </View>

          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <Entypo name="chevron-small-right" color="black" size={22} />
          </Animated.View>
        </TouchableOpacity>

        {/* Sub Items */}
        <Animated.View
          style={{
            maxHeight: heightInterpolate,
            overflow: 'hidden',
          }}
        >
          {shouldRender && (
            <View>
              {subItems.map((item, index) => {
                const isClickable = !!item.screen;
                const Wrapper = isClickable ? TouchableOpacity : View;

                return (
                  <Wrapper
                    key={index}
                    style={{
                      flexDirection: 'row',
                      paddingHorizontal: 7,
                      alignItems: 'center',
                      marginStart: 20,
                      paddingVertical: 6,
                    }}
                    {...(isClickable && {
                      onPress: () => navigation.navigate(item.screen),
                    })}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        fontFamily: Fonts.Bold,
                        color: 'black',
                      }}
                    >
                      •
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        fontFamily: Fonts.Regular,
                        marginStart: 2,
                        color: isClickable ? 'black' : 'gray',
                      }}
                    >
                      {item.label}
                    </Text>
                  </Wrapper>
                );
              })}
            </View>
          )}
        </Animated.View>
      </View>
    );
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    try {
      await AsyncStorage.removeItem('admin_id');
      await AsyncStorage.removeItem('username');
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (err) {
      console.log('Error while logging out:', err);
    } finally {
      setShowLogoutModal(false);
    }
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <Header headername={'Edit Effects'} />
      <View style={{ marginTop: 20, marginHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 20 }}>
        <TouchableOpacity disabled>
          <Image source={user} style={{ width: 90, height: 90 }} />
        </TouchableOpacity>
        <Text style={{ fontSize: 14, fontFamily: Fonts.Regular, color: 'black' }}>Hello , {username || 'unkown'}</Text>
      </View>

      {/* Drawer Menu */}
      <View style={{ flex: 1, marginTop: 15, marginHorizontal: 0, justifyContent: 'space-between' }}>
        <View>
          {/* Dashboard */}
          <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={{flexDirection: 'row',alignItems: 'center',paddingVertical: 7,paddingHorizontal: 7,}}>
            <AntDesign name="home" size={24} color="black" style={{ marginRight: 6 }} /> 
            <Text style={{ fontFamily: Fonts.Regular, fontSize: 16 }}>Dashboard</Text>
          </TouchableOpacity>
          <View style={{ height: 1, backgroundColor: '#E0E0E0', marginVertical: 0 }} />

          {/* Expandable Menus */}
          <ExpandableMenuItem
            title="Master"
            icon="setting" // ✅ icon name
            iconType='ant'
            subItems={[
              { label: 'Staff', screen: 'StaffList' },
              { label: 'Studio', screen: 'Packagelist' },
              { label: 'Manage Work Type', screen: 'ProductMaster' },
            ]}
            expanded={expandedMenu === 'Master'}
            onToggle={handleToggleMenu}
            navigation={navigation}
          />
          <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

          <ExpandableMenuItem
            title="Job Entry"
            icon="bars"
            iconType='ant'
            subItems={[
              { label: 'Studio Job', screen: 'StudioJobList' },
              { label: 'Staff Work', screen: 'StaffWorkList' },
            ]}
            expanded={expandedMenu === 'Job Entry'}
            onToggle={handleToggleMenu}
            navigation={navigation}
          />
          <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

          <ExpandableMenuItem
            title="Report Card"
            icon="book"
            iconType='ant'
            subItems={[
              { label: 'Staff Report', screen: 'StaffReport' },
              { label: 'Job Report', screen: 'JobReport' },
              { label: 'Month Report', screen: 'MonthReport' },
            ]}
            expanded={expandedMenu === 'Report Card'}
            onToggle={handleToggleMenu}
            navigation={navigation}
          />
          <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

          <ExpandableMenuItem
            title="Payment"
            icon="money"
            iconType='material'
            subItems={[{ label: 'Job Payment', screen: 'ListJobPayment' }]}
            expanded={expandedMenu === 'Payment'}
            onToggle={handleToggleMenu} 
            navigation={navigation}
          />
          <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

          <ExpandableMenuItem
            title="Salary Payment"
            icon="payment"
            iconType='material'
            subItems={[{ label: 'Staff Payment', screen: 'StaffPayment' }]}
            expanded={expandedMenu === 'Salary Payment'}
            onToggle={handleToggleMenu}
            navigation={navigation}
          />
          <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />

          <ExpandableMenuItem
            title="Expense Module"
            icon="wallet"
            iconType='ant'
            subItems={[{ label: 'Expense', screen: 'ListExpense' }]}
            expanded={expandedMenu === 'Expense Module'}
            onToggle={handleToggleMenu} 
            navigation={navigation}
          />
          <View style={{ height: 1, backgroundColor: '#E0E0E0' }} />
        </View>

        {/* Logout / Switch */}
        <View>
          <TouchableOpacity onPress={() => {navigation.navigate('FinancialYear');}} style={{ alignItems: 'center', flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 15, borderTopWidth: 1, borderTopColor: '#E0E0E0', }} >
            <Entypo name="swap" size={20} color="black" />
            <Text style={{ marginLeft: 8, fontSize: 16, fontFamily: Fonts.Regular, color: 'black' }}>Switch Year</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleLogout} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 15, borderTopWidth: 1, borderTopColor: '#E0E0E0', backgroundColor: '#f8f8f8', }} >
            <Entypo name="log-out" size={20} color="red" />
            <Text style={{ marginLeft: 8, fontSize: 16, fontFamily: Fonts.Bold, color: 'red' }}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Logout Modal */}
      <Modal transparent visible={showLogoutModal} animationType="fade">
        <TouchableOpacity activeOpacity={1} onPress={cancelLogout} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', }} >
          <View style={{ width: '80%', backgroundColor: '#fff', borderRadius: 14, padding: 20, }} >
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>Confirm Logout</Text>
            <Text style={{ fontSize: 15, marginBottom: 20 }}>Are you sure you want to logout?</Text>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={cancelLogout} style={{ backgroundColor: '#E0E0E0', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 5, marginRight: 10, }} >
                <Text style={{ fontSize: 16, color: 'black' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={confirmLogout} style={{ backgroundColor: 'red', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 5, }} >
                <Text style={{ fontSize: 16, color: 'white' }}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export default DrawerNavigation;
