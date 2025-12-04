import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Platform,
  FlatList,
  Modal,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import Header from "../Commoncomponent/Header";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Dropdown } from "react-native-element-dropdown";
import FontAwesome from "react-native-vector-icons/FontAwesome"; // for calendar icon
import Entypo from 'react-native-vector-icons/Entypo';
import { API, Colors, Fonts } from "../Commoncomponent/Constants";
import { useFocusEffect } from "@react-navigation/native";
import Feather from 'react-native-vector-icons/Feather';
import RNHTMLtoPDF, { generatePDF } from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';
import DeleteConfirmModal from "../Commoncomponent/DeleteConfirmModal";
import AsyncStorage from "@react-native-async-storage/async-storage";

const StudioJobList = ({navigation}) => {
  const [searchText, setSearchText] = useState(null);
  const [Category, setCategory] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [pickerMode, setPickerMode] = useState(null); // "start" or "end"
  const [endDate, setEndDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [currentPicker, setCurrentPicker] = useState(null);
  const [StudioList, setStudioList] = useState(null);
  const [filterStudioList, setFilteredList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [modalPosition, setModalPosition] = useState({ top: 0, right: 0 });
  const [selecetdJob , SetSelectedJob] = useState([]);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [financialYearData, setFinancialYearData] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

const statusOptions = [
  { label: "Confirm", value: "Confirm" },
  { label: "Pending", value: "Pending" },
  { label: "Reject", value: "Reject" },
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
  const handleCancelDelete = () => {
  setShowDeleteModal(false);
};
const handleConfirmDelete = () => {
  handleDelete(selecetdJob.id); // your API call
  setShowDeleteModal(false); // close modal
};
 const handleDelete = async (id) => {
        const url = API.delete_studio_job;
        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: id,
            }),
        });
        const result = await response.json();
        if (result.code == "200") {
            ListStudioJob();
        } else {
            // setProductlist([]);
            // Handle error if needed
        }
        // setLoading(false);
    };
  const data = [
    { label: "All", value: " " },
    { label: "Wedding", value: "Wedding" },
    { label: "Pre Wedding", value: "Pre Wedding" },
  ];

const ListStudioJob = async () => {
    setLoading(true)
  console.log(Category,formatDate(startDate),formatDate(endDate));
  const url = API.list_studio_job;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
     body: JSON.stringify({
        category: Category || null,
        start_date: startDate ? formatDate(startDate) : null,
        end_date: endDate ? formatDate(endDate) : null,
        studio_id: null,
        couple_name: searchText || null,
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
    }),
    });
    const result = await response.json();
    console.log('Result:', result);
    if (result.code == 200) {
    setLoading(false)
      setStudioList(result.payload);
      setFilteredList(result.payload);
    } else {
    setLoading(false)
      setStudioList([]);
      console.log('Error while listing package:', result);
    }
  } catch (error) {
    console.log('Fetch failed:', error);
  }
};
const openStatusModal = (jobId, currentStatus) => {
  setSelectedJobId(jobId);
  setSelectedStatus(currentStatus); // prefill dropdown with current status
  setStatusModalVisible(true);
};
const updateStatus = async (status) => {
  setLoading(true);
  try {
    const response = await fetch(API.update_studio_job_status, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: selectedJobId,
        action: status,
      }),
    });

    const result = await response.json();
    if (result.code == 200) {
      ListStudioJob(); // refresh list
    } else {
      console.log("Error while updating status:", result);
    }
  } catch (error) {
    console.log("Fetch failed:", error);
  } finally {
    setLoading(false);
  }
};
    useFocusEffect(
            React.useCallback(() => {
                ListStudioJob();
            }, [Category,endDate,startDate,searchText,financialYearData])
        );
  const formatDate = (date) => {
    if (!date) return "dd/mm/yyyy";
    const d = new Date(date);
    let day = d.getDate().toString().padStart(2, "0");
    let month = (d.getMonth() + 1).toString().padStart(2, "0");
    let year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };
const handlePress = (type) => {
  setPickerMode(type);
  setShowPicker(true);
};


 const onChange = (event, selectedDate) => {
  // 👇 Check if the user pressed "cancel"
  if (event.type === "dismissed") {
    setShowPicker(false);
    return;
  }

  setShowPicker(false);

  if (selectedDate) {
    if (pickerMode === "start") {
      if (endDate && selectedDate > endDate) {
        Alert.alert("Invalid Date", "Start date cannot be after end date.");
      } else {
        setStartDate(selectedDate);
      }
    } else if (pickerMode === "end") {
      if (startDate && selectedDate < startDate) {
        Alert.alert("Invalid Date", "End date cannot be before start date.");
      } else {
        setEndDate(selectedDate);
      }
    }
  }
};
 const generateSalaryPDF = async data => {
    console.log('generateSalaryPDF');
    // Final data URI
    const logoUri = `data:image/png;base64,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`;
    const htmlContent = `
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 10px; }
          .header img { width: 200px; height: auto; }
          .sub-header { text-align: center; font-size: 12px; margin-bottom: 20px; }
          .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          .table td { border: 1px solid black; padding: 8px; }
          .thank { margin-top: 50px; text-align: center; font-size: 16px; }
          .divider { border-top: 2px solid black; margin: 15px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <img src="${logoUri}" alt="Logo" />
        </div>
        <div class="sub-header">
          EDIT EFFECTS Office No 203, 2nd Floor, UNITECH BUSINESS HUB, Opp. BBC Building,<br/>
          Savaliya Circle, Yogichowk, Surat. Pin code - 395010<br/>
          Mobile No: <b>7405299634</b>
        </div>

        <div class="divider"></div>
        <h3 style="text-align:center;">Studio Name: ${data.studio_name}</h3>

        <table class="table">
          <tr>
            <td>TYPE:</td>
            <td>COUPLE NAME:</td>
            <td>DESCRIPTION:</td>
            <td>RECEIVING DATE:</td>
            <td>DELIVERY DATE:</td>
            </tr>
          <tr>
            <td>${data.type}</td>
            <td>${data.couple_name}</td>
            <td>${data.des}</td>
            <td>${data.receving_date}</td>
            <td>${data.delivery_date}</td>
          </tr>
         
        </table>

        <div class="thank">Thank You</div>
        <div class="divider"></div>
      </body>
      </html>
    `;

    console.log(
      'RNHTMLtoPDF loaded:',
      typeof RNHTMLtoPDF?.convert == 'function',
    );
    console.log(data.studio_name,'aaa');
    const options = {
      html: htmlContent,
      fileName: `${data.studio_name}`,
      directory:
        Platform.OS === 'ios' ? 'Documents' : RNFS.DownloadDirectoryPath,
      base64: true,
    };

    const file = await generatePDF(options);
    return file.filePath;
  };

 const handleGeneratePDF = async item => {
  try {
    console.log(item,'item');
    console.log(selecetdJob,'selecetdJob');

    const pdfPath = await generateSalaryPDF({
      type: item.category || 'Unknown',
      couple_name: item.couple_name || 'Unknown',
      des: item.description || 'N/A',
      receving_date: item.job_receliving_date || 'N/A',
      delivery_date: item.job_deliver_date || '',
      studio_name: item.studio_name || '',
    });

    if (pdfPath) {
      console.log('naigating')
      // Navigate to preview screen with the PDF path
      navigation.navigate('PDFPreviewScreen', { pdfPath, studioName: item.studio_name });
    }
  } catch (error) {
    console.log('Error generating PDF:', error);
  }
};

  const openMenu = (item, x, y) => {
    console.log(item);
        SetSelectedJob(item);
        navigation.navigate('StudioJobAdd',{selectedData:item})
  };
  return (
    <View style={{ flex: 1 ,backgroundColor:'white'}}>
      <Header headername={"Studio Job"} />

      {/* Row 2: Start Date + End Date */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          padding: 10,
        }}
      >
        {/* Start Date */}
        <TouchableOpacity
          onPress={() => handlePress("start")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 6,
            paddingHorizontal: 10,
            height: 40,
            width: "32%",
          }}
        >
          <FontAwesome name="calendar" size={16} color="#333" />
          <Text style={{ marginLeft: 8, fontSize: 12, color: "#333" ,fontFamily:Fonts.Medium}}>
            {formatDate(startDate)}
          </Text>
        </TouchableOpacity>

        {/* End Date */}
        <TouchableOpacity
          onPress={() => handlePress("end")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 6,
            paddingHorizontal: 10,
            height: 40,
            width: "32%",
          }}
        >
          <FontAwesome name="calendar" size={16} color="#333" />
          <Text style={{ marginLeft: 8, fontSize: 12, color: "#333" ,fontFamily:Fonts.Medium}}>
            {formatDate(endDate)}
          </Text>
        </TouchableOpacity>
         {/* Dropdown */}
       <Dropdown
            style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 6,
                paddingHorizontal: 8,
                height: 40,
                width: "30%",
            }}
            placeholder="Select"
            data={data}
            labelField="label"
            valueField="value"
            value={Category}
            onChange={(item) => setCategory(item.value)}
            showsVerticalScrollIndicator={true}
            // Customize placeholder
            placeholderStyle={{
                fontSize: 12,       // placeholder font size
                color: "grey",
                fontFamily:Fonts.Medium
            }}

            // Customize selected text
            selectedTextStyle={{
                fontSize: 12,       // selected text font size
                color: "#000",
                fontFamily:Fonts.Medium
            }}
            renderItem={(item) => (
                <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                <Text style={{ fontSize: 12,  color: "#000" ,fontFamily:Fonts.Medium}}>
                    {item.label}
                </Text>
                </View>
            )}
        />
      </View>

  {showPicker && (
  <DateTimePicker
    value={
      pickerMode === "start"
        ? startDate || new Date()
        : endDate || new Date()
    }
    mode="date"
    display="default"
    onChange={onChange}
    // 🔹 Only validate end date
    minimumDate={pickerMode === "end" ? startDate || new Date() : undefined}
  />
)}


        {/* Row 1: Search + Dropdown */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          padding: 10,
        }}
      >
        {/* Search bar */}
        <TextInput
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 6,
            paddingHorizontal: 10,
            height: 40,
            width: "98%",
          }}
          placeholder="Search by Couple name.."
          placeholderTextColor={'grey'}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

{loading ? (
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.appcolor} />
            </View>
):
StudioList && StudioList.length > 0 ? (

      <View style={{ flex: 1, padding: 10 }}>
         <ScrollView horizontal>
    <View>
  {/* Header Row */}
  <View
    style={{
      flexDirection: "row",
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: "#ccc",
      backgroundColor: "#f2f2f2",
      minHeight: 40,
    }}
  >
    {[
      { label: "Sr No.", width: 50 },
      { label: "Studio Name", width: 120 },
      { label: "Couple", width: 120 },
      { label: "Job Type", width: 100 },
      { label: "Job Received Date", width: 120 },
      { label: "Job Delivery Date", width: 120 },
      // { label: "Reminder", width: 120 },
      // { label: "Contact No", width: 120 },
      // { label: "Alternative No", width: 120 },
      // { label: "Email", width: 150 },
      // { label: "Address", width: 180 },
      // { label: "Reference", width: 120 },
      // { label: "Instagram", width: 200 },
      // { label: "Description", width: 150 },
      // { label: "Location", width: 150 },
      { label: "Status", width: 100 },
      { label: "Action", width: 100, noBorder: true },
    ].map((col, idx) => (
      <View
        key={idx}
        style={{
          width: col.width,
          borderRightWidth: col.noBorder ? 0 : 1,
          borderColor: "#ddd",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            padding: 6,
            fontFamily: Fonts.Medium,
            fontSize: 12,
            textAlign:'center'
          }}
        >
          {col.label}
        </Text>
      </View>
    ))}
  </View>

  {/* Data Rows */}
  <FlatList
    data={StudioList}
    keyExtractor={(item, index) => index.toString()}
    renderItem={({ item, index }) => (
      <View
        style={{
          flexDirection: "row",
          borderBottomWidth: 1,
          borderColor: "#ddd",
          minHeight: 40,
        }}
      >
        {/* Sr No. */}
        <View style={{ width: 50, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center", alignItems: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: Fonts.Regular ,textAlign:'center'}}>{index + 1}</Text>
        </View>

        {/* Studio Name */}
        <View style={{ width: 120, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: Fonts.Regular ,textAlign:'center'}}>{item.studio_name}</Text>
        </View>

        {/* Couple */}
        <View style={{ width: 120, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: Fonts.Regular ,textAlign:'center'}}>{item.couple_name}</Text>
        </View>

        {/* Category */}
        <View style={{ width: 100, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: Fonts.Regular ,textAlign:'center'}}>{item.category}</Text>
        </View>

        {/* Job Received */}
        <View style={{ width: 120, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: Fonts.Regular ,textAlign:'center'}}>{item.job_receliving_date}</Text>
        </View>

        {/* Delivery */}
        <View style={{ width: 120, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center" }}>
          <Text style={{ fontSize: 12, fontFamily: Fonts.Regular,textAlign:'center' }}>{item.job_deliver_date}</Text>
        </View>


        {/* Status */}
        <View style={{ width: 100, borderRightWidth: 1, borderColor: "#ddd", justifyContent: "center", alignItems: "center" }}>
           <TouchableOpacity
              onPress={() => openStatusModal(item.id, item.status)}
              style={{
                backgroundColor:
                  item.status === "Confirm"
                    ? "green"
                    : item.status === "Pending"
                    ? "orange"
                    : "red",
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 5,
              }}
            >
            <Text style={{ color: "#fff", fontSize: 12 ,fontFamily:Fonts.Regular}}>{item.status}</Text>
          </TouchableOpacity>
        </View>

        {/* Action */}
        <View style={{ width: 150, flexDirection: "row", justifyContent: "center", alignItems: "center" ,gap:15}}>
                          <TouchableOpacity style={{padding:2}} onPress={() => { SetSelectedJob(item);handleGeneratePDF(item)}}>
                            <FontAwesome name="whatsapp" size={20} color="green" />
                          </TouchableOpacity>
          
                          <TouchableOpacity
                          style={{padding:2}}
                            onPress={() => {
                              setSelectedRecord(item);
                              setModalVisible(true);
                            }}>
                            <FontAwesome name="eye" size={20} color="black" />
                          </TouchableOpacity>
          <TouchableOpacity onPress={() => openMenu(item)} style={{ marginRight: 0,padding:2 }}>
            <FontAwesome name="edit" size={18} color="blue" />
          </TouchableOpacity>
          <TouchableOpacity style={{padding:2}} onPress={() => { setShowDeleteModal(true); SetSelectedJob(item); }}>
            <FontAwesome name="trash" size={18} color="red" />
          </TouchableOpacity>
        </View>
      </View>
    )}
  />
</View>

    </ScrollView>
    </View>
    ):
    <Text style={{flex:1, textAlign: "center", marginTop: 20 }}>  
    No Studio Jobs Found
  </Text>
}
    <DeleteConfirmModal
            visible={showDeleteModal}
            title="Delete Category"
            message={`Are you sure you want to delete ${selecetdJob?.couple_name} Couple Booking ?`}
            onCancel={handleCancelDelete}
            onConfirm={handleConfirmDelete}
            />
    <Modal
           visible={modalVisible}
           transparent
           animationType="slide"
           onRequestClose={() => setModalVisible(false)}>
           <TouchableOpacity
             onPress={() => setModalVisible(false)}
             style={{
               flex: 1,
               backgroundColor: 'rgba(0,0,0,0.5)',
               justifyContent: 'center',
               alignItems: 'center',
             }}>
             <View
               onStartShouldSetResponder={() => true}
               style={{
                 width: '90%',
                 backgroundColor: '#fff',
                 padding: 20,
                 borderRadius: 10,
               }}>
               <Text
                 style={{
                   fontWeight: 'bold',
                   fontSize: 18,
                   marginBottom: 15,
                   textAlign: 'center',
                 }}>
                 Record Details
               </Text>
   
               {selectedRecord && (
                 <View style={{}}>
                   {[
                  ['Job Type', selectedRecord.category],
                  ['Studio Name', selectedRecord.studio_name],
                  ['Couple Name', selectedRecord.couple_name],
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
                  ['Entry Date', selectedRecord.entry_date],
                   ].map(([label, value], index) => (
                     <View
                       key={index}
                       style={{
                         flexDirection: 'row',
                         marginBottom: 8,
                         alignItems: 'flex-start',
                       }}>
                       <Text
                         style={{
                           width: 170,
                           fontWeight: 'bold',
                           fontSize: 13,
                           color: '#333',
                         }}>
                         {label}:
                       </Text>
                       <Text
                         style={{
                           flex: 1,
                           fontSize: 12,
                           color: '#555',
                         }}>
                         {value || '-'}
                       </Text>
                     </View>
                   ))}
                 </View>
               )}
   
              <View style={{flexDirection:'row',justifyContent:'flex-end',gap:15}}>
                <TouchableOpacity
                 onPress={() => setModalVisible(false)}
                 style={{
                   marginTop: 20,
                   alignSelf: 'center',
                   backgroundColor: '#eee',
                   paddingVertical: 6,
                   paddingHorizontal: 15,
                   borderRadius: 6,
                 }}>
                 <Text style={{color: '#000', fontSize: 14,fontFamily:Fonts.Regular}}>Close</Text>
               </TouchableOpacity>
               <TouchableOpacity
                 onPress={() => {setShowDeleteModal(true); SetSelectedJob(selectedRecord);setModalVisible(false)}}
                 style={{
                   marginTop: 20,
                   alignSelf: 'center',
                   backgroundColor: 'red',
                  paddingVertical: 6,
                   paddingHorizontal: 15,
                   borderRadius: 6,
                 }}>
                 <Text style={{color: '#fff', fontSize: 14,fontFamily:Fonts.Regular}}>Delete</Text>
               </TouchableOpacity>
               <TouchableOpacity
                 onPress={() => {setModalVisible(false);openMenu(selectedRecord)}}
                 style={{
                   marginTop: 20,
                   alignSelf: 'center',
                   backgroundColor: '#007bff',
                  paddingVertical: 6,
                   paddingHorizontal: 15,
                   borderRadius: 6,
                 }}>
                 <Text style={{color: '#fff', fontSize: 14,fontFamily:Fonts.Regular}}>Edit</Text>
               </TouchableOpacity>
              </View>
             </View>
           </TouchableOpacity>
         </Modal>
    <Modal
  visible={statusModalVisible}
  transparent
  animationType="fade"
  onRequestClose={() => setStatusModalVisible(false)}
>
  <TouchableOpacity
    style={{
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.5)",
    }}
    onPress={() => setStatusModalVisible(false)}
  >
    <View
    onStartShouldSetResponder={() => true}
      style={{
        backgroundColor: "white",
        padding: 20,
        borderRadius: 12,
        width: "85%",
      }}
    >
      <Text
        style={{
          fontFamily: Fonts.Medium,
          fontSize: 16,
          marginBottom: 12,
        }}
      >
        Change Status
      </Text>

      <Dropdown
        style={{
          height: 50,
          borderColor: "#ccc",
          borderWidth: 1,
          borderRadius: 8,
          paddingHorizontal: 10,
        }}
        data={statusOptions}
        labelField="label"
        valueField="value"
        placeholder="Select Status"
        placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
        selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
        value={selectedStatus}
        onChange={(item) => setSelectedStatus(item.value)}
        renderItem={(item) => (
          <View style={{ padding: 10 }}>
            <Text style={{ fontFamily: Fonts.Medium, fontSize: 14 }}>
              {item.label}
            </Text>
          </View>
        )}
      />

      {/* Buttons */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          marginTop: 20,
        }}
      >
        <TouchableOpacity
          onPress={() => setStatusModalVisible(false)}
          style={{ marginRight: 15 ,paddingVertical:6,paddingHorizontal:5 ,backgroundColor:'red' ,borderRadius:5 }}
        >
          <Text style={{ color: "white", fontFamily: Fonts.Medium }}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            console.log("Selected Status:", selectedStatus);
            updateStatus(selectedStatus);
            setStatusModalVisible(false);
          }}
          style={{ marginRight: 15 ,paddingVertical:6,paddingHorizontal:12 ,backgroundColor:'green' ,borderRadius:5 }}
        >
          <Text style={{ color: "white", fontFamily: Fonts.Medium }}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
</Modal>

    <TouchableOpacity onPress={()=>navigation.navigate('StudioJobAdd')} style={{justifyContent:'flex-end',backgroundColor:'black',paddingVertical:12,paddingHorizontal:5,marginBottom:3,alignItems:'center',marginHorizontal:8,borderRadius:10}}>
        <Text style={{color:'white',fontFamily:Fonts.Medium,fontSize:14}}>Add Studio Job</Text>
    </TouchableOpacity>
    </View>
  );
};

export default StudioJobList;
const styles = StyleSheet.create({
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalBox: { width: '80%', backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    modalTitle: { fontSize: 16, fontFamily: Fonts.Medium, color: 'black' },
    popupBox: { position: 'absolute', gap: 10, backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
    popupOption: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    popupText: { fontSize: 16, fontFamily: Fonts.Medium, color: 'black' },
})