import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Keyboard, Image, ActivityIndicator, Platform } from 'react-native'
import React, { useEffect, useState } from 'react'
import Header from '../Commoncomponent/Header'
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import MyButton from '../Commoncomponent/MyButton';
import { Fonts, Colors, API } from '../Commoncomponent/Constants';
import { useFocusEffect } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import DocumentPicker from "react-native-document-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import RNFS from "react-native-fs";
const StaffAdd = ({ navigation, route }) => {
    const { staffid } = route.params || {};
    console.log('staffid',staffid);
    const staffTypes = [
        { label: 'Personal Staff', value: 'Personal Staff' },
        { label: 'Influencer Staff', value: 'Influencer Staff' },
    ];
    const [Data, setData] = useState([]);
    const [staffname, setStaffname] = useState("");
    const [staffmobile, setStaffMobile] = useState("");
    const [anothermobile, setAnothermobile] = useState("");
    const [staffaddress, setStaffaddress] = useState("");
    const [email, setEmail] = useState("");       // instead of hobby
    const [reference, setReference] = useState(""); // separate from hobby
    const [formattedDate, setFormattedDate] = useState("");
    const [errors, setErrors] = useState({});
    const [base64Data, setBase64Data] = useState("");
    console.log('base64Data',base64Data);
    const [hobby, setHobby] = useState(null);
    const [rate, setRate] = useState(null);
    const [openingbalance, setOpeningBalance] = useState(null);
    const [camerakit, setCameraKit] = useState(null);
    const [staffType, setStaffType] = useState(null);
    const [selectedcat, setSelectedCat] = useState(null);
    const [date, setDate] = useState(Data.office_joining_date || new Date());
    const [showPicker, setShowPicker] = useState(false);
    const [fileName, setFileName] = useState(null);
    const [fileUri, setFileUri] = useState(null)
    const [mainloading, setMainloading] = useState(false);
    const [loading, setLoading] = useState(false);
  const handleChange = (event, selectedDate) => {
  if (Platform.OS === "android") {
    // Android provides event.type
    if (event.type === "dismissed") {
      setShowPicker(false); // close without changing
      return;
    }
  }

  if (selectedDate) {
    setShowPicker(false);
    setDate(selectedDate);

    // Format DD/MM/YYYY
    const day = selectedDate.getDate().toString().padStart(2, "0");
    const month = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
    const year = selectedDate.getFullYear();
    setFormattedDate(`${day}/${month}/${year}`);
  }
};
    const handleValidation = () => {
  let tempErrors = {};

  // Staff Name
  if (!staffname || staffname.trim() === "") {
    tempErrors.staffname = true;
  }

  // Staff Mobile (must be 10 digits)
  if (!staffmobile || staffmobile.length !== 10) {
    tempErrors.staffmobile = true;
  }

  // Another Mobile (optional, but if entered must be 10 digits)
  if (!anothermobile && anothermobile.length !== 10) {
    tempErrors.anothermobile = true;
  }

  // Staff Address
  if (!staffaddress || staffaddress.trim() === "") {
    tempErrors.staffaddress = true;
  }

  // Email (optional but validate if entered)
  if (!email && !/^\S+@\S+\.\S+$/.test(email)) {
    tempErrors.email = true;
  }

  // Reference
  if (!reference || reference.trim() === "") {
    tempErrors.reference = true;
  }

  // Office Joining Date
  if (!formattedDate) {
    tempErrors.joiningDate = true;
  }

  setErrors(tempErrors);
  return Object.keys(tempErrors).length === 0;
};


    const addstaff = async () => {
        if (!handleValidation()) return;
        setLoading(true);
        console.log('done');

        const url = API.add_staff;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                staff_name: staffname,
                whatsapp_number: staffmobile,
                alternative_number: anothermobile,
                reference_by: reference,
                office_joining_date: date,
                email: email,
                address: staffaddress,
                id_proof: base64Data,
            }),
        });
        const result = await response.json();
        if (result.code == 200) {
            navigation.goBack();
        } else {
            console.log('error while adding Staff');
        }
        setLoading(false);
    };

    const updatestaff = async () => {
        // if (!handleValidation()) return;
        setLoading(true);

        const url = API.update_staff;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                staff_id:staffid,
                staff_name: staffname,
                whatsapp_number: staffmobile,
                alternative_number: anothermobile,
                reference_by: reference,
                office_joining_date: date,
                email: email,
                address: staffaddress,
                id_proof: base64Data,
            }),
        });
        const result = await response.json();
        if (result.code == "200") {
            navigation.goBack();
        } else {
            console.log('error while update Staff');
        }
        setLoading(false);
    };

    const staffdetail = async () => {
        if (!staffid) return;
        // setMainloading(true);
        console.log('done');
        const url = API.list_staff;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                staff_id: staffid
            }),
        });
        const result = await response.json();
        if (result.code == 200) {
            console.log(result.payload);
            setData(result.payload[0]);

        } else {
            console.log('error while listing Staff details');
        }
        setMainloading(false);
    };
    // Formatter function
    const formatDate = (d) => {
    if (!(d instanceof Date) || isNaN(d)) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
    };
        useEffect(() => {
      if (Data) {
        setStaffname(Data.staff_name || "");
        setStaffMobile(Data.whatsapp_number || "");
        setAnothermobile(Data.alternative_number || "");
        setStaffaddress(Data.address || "");
        setEmail(Data.email || "");
        setReference(Data.reference_by || "");
        setFileUri(Data.id_proof||"");
        if (Data.office_joining_date) {
    const parsedDate = new Date(Data.office_joining_date); 
    if (!isNaN(parsedDate)) {
      setDate(parsedDate);
      setFormattedDate(formatDate(parsedDate)); // custom formatter
    }
  }
        setFileName(Data.id_proof|| "");
        setLoading(false); // ✅ stop loader here
      }
    }, [Data]);
    useFocusEffect(
        React.useCallback(() => {
            staffdetail();
        }, [])
    );

    if (mainloading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.appcolor} />
            </View>
        );
    }
const handlePickAndShare = async () => {
  try {
    const res = await DocumentPicker.pick({
      type: [DocumentPicker.types.images, DocumentPicker.types.pdf],
    });

    const file = res[0];
    setFileName(file.name);
    setFileUri(file.uri);

    let filePath = file.uri;

    // Android me content:// ko file path me convert karna padega
    if (filePath.startsWith("content://")) {
      const destPath = `${RNFS.TemporaryDirectoryPath}/${file.name}`;
      await RNFS.copyFile(filePath, destPath);
      filePath = destPath;
    }

    // Base64
    const base64 = await RNFS.readFile(filePath, "base64");

    // extension nikalna
    const ext = file.name.split(".").pop().toLowerCase();

    // content-type manually map karo
    let contentType = "application/octet-stream";
    if (ext === "jpg" || ext === "jpeg") contentType = "image/jpeg";
    else if (ext === "png") contentType = "image/png";
    else if (ext === "pdf") contentType = "application/pdf";

    // data URI format me convert karo
    const dataUri = `data:${contentType};base64,${base64}`;
    setBase64Data(dataUri);

    console.log("File Name:", file.name);
    console.log("File URI:", file.uri);
    console.log("Data URI:", dataUri.substring(0, 100) + "...");
  } catch (err) {
    if (DocumentPicker.isCancel(err)) {
      console.log("User cancelled picker");
    } else {
      Alert.alert("Error", err.message);
    }
  }
};

    return (
        <View style={{ flex: 1 }}>
            <Header headername={staffid ? 'Update Staff' : 'Add Staff'} />
            <View style={{ flex: 1, margin: 10, }}>
                <ScrollView nestedScrollEnabled={true} keyboardShouldPersistTaps='handled'>
                    <Text style={styles.label}>Satff Name: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="user" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Staff Name"
                            value={staffname}
                            onChangeText={setStaffname}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.staffname &&
                            <MaterialIcons name="error-outline" size={20} color="red" />
                        }
                    </View>

                    <Text style={styles.label}>Staff Mobile: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="phone" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Staff Mobile"
                            value={staffmobile}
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

                    <Text style={styles.label}>Another Mobile:  <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="phone" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Enter another mobile"
                            value={anothermobile}
                            maxLength={10}
                            keyboardType='numeric'
                            onChangeText={setAnothermobile}
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.anothermobile && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>

                    <Text style={styles.label}>Staff Address: <Text style={{ color: 'red' }}>
                        *</Text></Text>
                    <View style={styles.inputContainer}>
                        <Feather name="map-pin" size={20} color={'black'} style={styles.inputIcon} />
                        <TextInput
                            placeholder="Staff Address"
                            value={staffaddress}
                            onChangeText={setStaffaddress}
                            multiline={true}
                            style={[styles.input, { minHeight: 60 }]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.staffaddress && <MaterialIcons name="error-outline" size={20} color="red" />}

                    </View>

                    <Text style={styles.label}>Staff Email:  <Text style={{ color: 'red' }}>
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
                            placeholder="Enter Reference"
                            value={reference}
                            onChangeText={setReference}
                            multiline={true}
                            style={[styles.input]}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.reference && <MaterialIcons name="error-outline" size={20} color="red" />}
                    </View>

                     <Text style={styles.label}>Office Joining Date : <Text style={{ color: 'red' }}>
                        *</Text></Text>

                    <TouchableOpacity onPress={() => setShowPicker(true)} activeOpacity={0.8}>
                        <View style={styles.inputContainer}>
                        <FontAwesome
                            name="calendar"
                            size={20}
                            color={'black'}
                            style={styles.inputIcon}
                        />
                        <TextInput
                            placeholder="DD/MM/YYYY"
                            value={formattedDate}
                            editable={false} // stop typing
                            style={styles.input}
                            placeholderTextColor={Colors.PLACEHOLDER}
                        />
                        {errors.joiningDate && <MaterialIcons name="error-outline" size={20} color="red" />}

                        </View>

                    </TouchableOpacity>

                    {showPicker && (
                        <DateTimePicker
                        value={date}
                        mode="date"
                        display={Platform.OS === "ios" ? "spinner" : "default"}
                        onChange={handleChange}
                        />
                    )}


                    <Text style={styles.label}>ID Proof :</Text>
                        <TouchableOpacity onPress={handlePickAndShare} activeOpacity={0.8}>
                            <View style={{ flexDirection: 'row',
                                alignItems: 'center',
                                borderRadius: 20,
                                paddingHorizontal: 10,
                                marginBottom: 15,
                                backgroundColor: Colors.inputtextbgc,height:165,justifyContent:'center',width:'59%'
                                }}>
                            {!fileUri &&       
                            <Entypo
                                name="camera"
                                size={26}
                                color={'grey'}
                                style={styles.inputIcon}
                            />
                            }
                           {fileUri && (
                            <Image 
                                source={{ uri: fileUri }}
                                style={{ width: 150, height: 150, resizeMode: 'cover' }}
                            />
                            )}
                            </View>
                        </TouchableOpacity>

                    {loading ?
                        <ActivityIndicator size="large" color={Colors.appcolor} />
                        : <View style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                            <MyButton btnname={staffid ?'Update':'Save'} btnwidth={200} textcolor={Colors.btntext} fontfamily={Fonts.Bold} fontsize={14} runFunc={staffid ? updatestaff : addstaff} />
                        </View>
                    }
                </ScrollView>
            </View>
        </View>
    )
}

export default StaffAdd
const styles = StyleSheet.create({
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        paddingHorizontal: 10,
        marginBottom: 15,
        backgroundColor: Colors.inputtextbgc
    },
    label: {
        fontSize: 14,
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
        height: 45,
        fontSize: 14,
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
    }
})