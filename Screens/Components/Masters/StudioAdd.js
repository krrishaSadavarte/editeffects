import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Keyboard, ActivityIndicator, Modal, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import Header from '../Commoncomponent/Header'
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Entypo from 'react-native-vector-icons/Entypo';
import MyButton from '../Commoncomponent/MyButton';
import { Fonts, Colors, API } from '../Commoncomponent/Constants';
import { useFocusEffect } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';


const PackageAdd = ({ navigation, route }) => {
  const { packageId} = route.params || {};
  console.log(packageId,'oo');
    const [Data, setData] = useState([]);
    const [staffname, setStaffname] = useState( "");
    const [staffmobile, setStaffMobile] = useState( "");
    const [anothermobile, setAnothermobile] = useState( "");
    const [staffaddress, setStaffaddress] = useState( "");
    const [email, setEmail] = useState( "");       // instead of hobby
    const [CountryCode, setCountryCode] = useState( ""); // separate from hobby
    const [InstaId, setInstId] = useState( ""); // separate from hobby
    const [reference, setReference] = useState(""); // separate from hobby
    const [errors, setErrors] = useState({});
    const [packageaddId, setpackageaddId] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [mainloading, setMainloading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [modalvisible, setModalvisible] = useState(false);
    const [modalPosition, setModalPosition] = useState({ top: 0, right: 0 });

  const openModal = (item, x, y) => {
    setModalPosition({ top: y - 15, left: x - 110 });
    setSelectedItem(item);
    setpackageaddId(item.package_master_id);
    setModalvisible(true);
  };

  const closeModal = () => {
    setModalvisible(false);
  };
// populate state from Data once
useEffect(() => {
  if (Data) {
    setStaffname(Data.studio_name || "");
    setStaffMobile(Data.whatsapp_number || "");
    setAnothermobile(Data.alternative_number || "");
    setStaffaddress(Data.studio_address || "");
    setEmail(Data.studio_email || "");
    setReference(Data.studio_reference || "");
    setCountryCode(Data.code || "");
    setInstId(Data.instagram_id || "");
    setLoading(false); // ✅ stop loader here
  }
}, [Data]);
  const confirmDelete = () => {
    Alert.alert('Delete', 'Are you sure you want to delete this package?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (packageaddId) {
            deletesinglequot();
            setModalvisible(false);
          } else {
            await localdeletepackage(selectedItem.package_id);
            await locallistpackages();
            setModalvisible(false);
          }
        }
      }
    ]);
  };
  const handleValidation = () => {
  let tempErrors = {};

  if (!staffname || staffname.trim() === "") {
    tempErrors.staffname = true;
  }

  if (!staffmobile || staffmobile.length !== 10) {
    tempErrors.staffmobile = true;
  }

  if (anothermobile && anothermobile.length !== 10) {
    tempErrors.anothermobile = true;
  }

  if (!staffaddress || staffaddress.trim() === "") {
    tempErrors.staffaddress = true;
  }

  if (!email && !/^\S+@\S+\.\S+$/.test(email)) {
    tempErrors.email = true;
  }

  if (!InstaId || InstaId.trim() === "") {
    tempErrors.InstId = true;
  }

  if (!reference || reference.trim() === "") {
    tempErrors.reference = true;
  }

  if (!CountryCode || CountryCode.trim() === "" || CountryCode === "0") {
    tempErrors.CountryCode = true;
  }

  setErrors(tempErrors);
  return Object.keys(tempErrors).length === 0;
};


  const Addpackage = async () => {
    console.log('handleValidation');

    if (!handleValidation()) return;
    console.log('handleValidationnnn');

    const url = API.add_studio;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        studio_name: staffname,
        whatsapp_number: staffmobile,
        studio_email: email,
        studio_reference: reference,
        code: CountryCode,
        alternative_number: anothermobile,
        instagram_id: InstaId,
        studio_address: staffaddress,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      navigation.goBack();
    } else {
      console.log('Error while submitting package');
    }
    // setMainloading(false);
  };

  const updatepackage = async () => {
    setMainloading(true);
    const url = API.update_studio;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        studio_id:packageId,
         studio_name: staffname,
        whatsapp_number: staffmobile,
        studio_email: email,
        studio_reference: reference,
        code: CountryCode,
        alternative_number: anothermobile,
        instagram_id: InstaId,
        studio_address: staffaddress,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      navigation.reset({
        index: 1,
        routes: [
          { name: 'Dashboard' },
          { name: 'Packagelist' },
        ],
      });
    } else {
      console.log('Error while submitting package');
    }
    setMainloading(false);
  };

  const packagedetail = async () => {
    try {
      console.log('ll');
      const url = API.list_studio;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studio_id: packageId
        }),
      });
      const result = await response.json();
      if (result.code == 200) {
        console.log('result',result.payload);
        setData(result.payload[0])
      } else {
        console.log('error while listing package details');
      }
    } catch (error) {
      console.log('Fetch failed:', error);
    } finally {
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      if(packageId!== null){

        packagedetail();
      }
    }, [])
  );

  if (mainloading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.appcolor} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1 }}>
      <Header headername={packageId ? 'Update Studio' : 'Add Studio'} />
      <View style={{ flex: 1, margin: 10, }}>
        <ScrollView nestedScrollEnabled={true} keyboardShouldPersistTaps='handled'>
                    <Text style={styles.label}>Studio Name: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="user" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Studio Name"
                            value={staffname}
                            onChangeText={setStaffname}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.staffname &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }
                    </View>
                      <Text style={styles.label}>Country Code: <Text style={{ color: 'red' }}>
                        *</Text> </Text>
                    <View style={styles.inputContainer}>
                        <Entypo name="globe" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Country Code"
                            value={CountryCode === "0" ? "" : CountryCode}
                            inputMode='numeric'
                            onChangeText={setCountryCode}
                            maxLength={3}
                            style={[styles.input]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.CountryCode && <MaterialIcons name="error-outline" size={20} color="red" />}
                    </View>  

                    <Text style={styles.label}>Studio Mobile: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="phone" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Studio Mobile"
                            value={staffmobile === "0" ? "" : staffmobile}
                            maxLength={10}
                            keyboardType='numeric'
                            onChangeText={setStaffMobile}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.staffmobile &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }
                    </View>

                    <Text style={styles.label}>Alternative Mobile:  <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="phone" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Alternative mobile"
                            value={anothermobile === "0" ? "" : anothermobile}
                            maxLength={10}
                            keyboardType='numeric'
                            onChangeText={setAnothermobile}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.anothermobile && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>

                    <Text style={styles.label}>Studio Address: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="map-pin" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Studio Address"
                            value={staffaddress}
                            onChangeText={setStaffaddress}
                            multiline={true}
                            style={[styles.input, { minHeight: 60 }]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.staffaddress && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>

                    <Text style={styles.label}>Email:  <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="mail" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Email"
                            value={email}
                            onChangeText={setEmail}
                            multiline={true}
                            style={[styles.input]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.email && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>

                    <Text style={styles.label}>Refrence By: <Text style={{ color: 'red' }}>
                        *</Text> </Text>
                    <View style={styles.inputContainer}>
                        <Feather name="user" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Refrence By"
                            value={ reference}
                            onChangeText={setReference}
                            multiline={true}
                            style={[styles.input]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.reference && <MaterialIcons name="error-outline" size={20} color="red" />}
                    </View>

                    <Text style={styles.label}>Instagram Id: <Text style={{ color: 'red' }}>
                        *</Text> </Text>
                    <View style={styles.inputContainer}>
                        <AntDesign name="instagram" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter Instagram Id"
                            value={InstaId}
                            onChangeText={setInstId}
                            multiline={true}
                            style={[styles.input]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.InstId && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>

                    {loading ?
                        <ActivityIndicator size="large" color={Colors.appcolor} />
                        : <View style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                            <MyButton btnname={packageId ?'Update': 'Save'} btnwidth={200} textcolor={Colors.btntext} fontfamily={Fonts.Bold} fontsize={14} runFunc={packageId ? updatepackage : Addpackage} />
                        </View>
                    }
                </ScrollView>
      </View>

      <Modal visible={modalvisible} transparent animationType="slide">
        <TouchableOpacity onPress={() => closeModal()} style={styles.modalOverlay}>
          <View onStartShouldSetResponder={() => true} style={[styles.popupBox, { top: modalPosition.top, left: modalPosition.left }]}>
            <TouchableOpacity onPress={() => { startEdit(); }} style={styles.popupOption}>
              <Feather name="edit" size={20} color={'black'} />
              <Text style={styles.popupText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { confirmDelete(); setModalvisible(false); }} style={styles.popupOption}>
              <Feather name="trash-2" size={20} color={'black'} />
              <Text style={styles.popupText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  )
}

export default PackageAdd

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: Colors.inputtextbgc
  },
  inputBox: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
    fontFamily: Fonts.Regular,
    fontSize: 12,
    color: Colors.text
  },
  selectedChipContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 0,
    paddingHorizontal: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e0f7fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    margin: 4,
    borderRadius: 12,
  },
  chipText: {
    fontSize: 12,
    color: Colors.text,
    fontFamily: Fonts.Regular
  },
  chipRemove: {
    marginLeft: 6,
    color: 'red',
    fontFamily: Fonts.Regular
  },
  label: {
    fontSize: 12,
    fontFamily: Fonts.Medium,
    marginBottom: 5,
    color: 'black',
    marginLeft: 5,
  },
  inputIcon: {
    marginRight: 10
  },
  input: {
    flex: 1,
    height: 40,
    fontSize: 12,
    fontFamily: Fonts.Regular,
    color: 'black'
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    resizeMode: 'cover',
  },
  card: { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 10, padding: 0, borderColor: '#E0E0E0', borderWidth: 1, backgroundColor: Colors.white, marginBottom: 5 },
  cardText: { width: '100%', padding: 10 },
  cardTitle: { fontFamily: Fonts.Regular, fontSize: 12, color: 'black', marginTop: 2 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalBox: { width: '80%', backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  modalTitle: { fontSize: 16, fontFamily: Fonts.Regular, color: Colors.text },
  saveBtn: { width: 250, backgroundColor: Colors.buttonbgcolor, paddingVertical: 10, borderRadius: 20, alignItems: 'center' },
  saveText: { color: Colors.text, fontSize: 14, fontFamily: Fonts.Bold },
  modalinput: { borderWidth: 1, borderRadius: 5, padding: 10, color: Colors.text, fontFamily: Fonts.Regular },
  asterisk: { color: 'red' },
  popupBox: { position: 'absolute', gap: 10, backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
  popupOption: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  popupText: { fontSize: 16, fontFamily: Fonts.Medium, color: 'black' },
})