import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Modal,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import Header from "../Commoncomponent/Header";
import { Dropdown } from "react-native-element-dropdown";
import FontAwesome from "react-native-vector-icons/FontAwesome"; // for calendar icon
import { API, Colors, Fonts } from "../Commoncomponent/Constants";
import { useFocusEffect } from "@react-navigation/native";
import DeleteConfirmModal from "../Commoncomponent/DeleteConfirmModal";
import AsyncStorage from "@react-native-async-storage/async-storage";

const StaffWorkList = ({navigation}) => {
  const [CategoryOption , SetCategoryOption] = useState([]);
  const [CategoryData, SetCategoryData] = useState(null);
  const [studioOptions,SetstudioOptions] = useState([]);
  const [studio, setStudio] = useState(null);
  const [Status, setStatus] = useState(null);
  const [StaffName , SetStaffName] = useState(null);
  const [StaffNameOption , SetStaffNameOption] = useState([]);
  const [StudioList, setStudioList] = useState(null);
  const [CoupleNameOption , SetCoupleNameOption] = useState([]);
  const [CoupleName , SetCoupleName] = useState(null);
  const [filterStudioList, setFilteredList] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selecetdJob , SetSelectedJob] = useState([]);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [financialYearData, setFinancialYearData] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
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
  const statusOptions = [
    { label: "Work In Progress", value: " Work in Progress" },
    { label: "Pending", value: "Pending" },
    { label: "Edit Done", value: "Edit Done" },
    { label: "Client Sent", value: "Client Sent" },
    { label: "Changes", value: "Changes" },
    { label: "Changes Done", value: "Changes Done" },
    { label: "Job Done", value: "Job Done" },
  ];
  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };
  const handleConfirmDelete = () => {
    handleDelete(selecetdJob.work_id); // your API call
    setShowDeleteModal(false); // close modal
  };
  const handleDelete = async (id) => {
        const url = API.delete_staff_work;
        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                work_id: id,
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
    { label: "Wedding", value: "wedding" },
    { label: "Pre Wedding", value: "Pre Wedding" },
  ];
  const listStudioNames = async() => {
       const url = API.list_studio;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({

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
    SetstudioOptions(formatted);
    } else {
      console.log('Error while submitting package');
    }
    
  };
  const listStaffName = async() => {
    const url = API.list_staff;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ }),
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
  const listCoupleName = async() => {
    const url = API.list_couple_name;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ category : CategoryData , studio_id :studio}),
    });
    const result = await response.json();
    if (result.code == 200) {
      const data = result.payload;
       // Map API → Dropdown format
      const formatted = data.map((item) => ({
        label: item.couple_name, // what to display
        value: item.id,   // what you store
        des: item.description,   // what you store
      }));
    SetCoupleNameOption(formatted);
    } else {
      console.log('Error while submitting package');
    }
    
  };
  const listCategory = async() => { 
    const url = API.list_MWT;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    const result = await response.json();
    if (result.code == 200) {
      const data = result.payload;
       // Map API → Dropdown format
      const formatted = data.map((item) => ({
        label: item.category_name, // what to display
        value: item.category_id,   // what you store
      }));
    SetCategoryOption(formatted);
    } else {
      console.log('Error while submitting package');
    }
    
  };
  const ListStudioJob = async () => {
        setLoading(true)
    const url = API.list_staff_work;
    console.log(CategoryData);
    try {
        const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            category: CategoryData,
            staff_name_id:StaffName,
            status: Status,
            studio_name_id: studio,
            couple_name_id: CoupleName,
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
  const updateStatus = async (selectedStatus) => {
        setLoading(true)
    const url = API.update_staff_work_status;
    try {
        const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            work_id: selectedJobId,
            action: selectedStatus,
        }),
        });
        const result = await response.json();
        if (result.code == 200) {
            ListStudioJob();
        setLoading(false)
        } else {
        setLoading(false)
        console.log('Error while listing package:', result);
        }
    } catch (error) {
        console.log('Fetch failed:', error);
    }
  };
  useFocusEffect(
          React.useCallback(() => {
              listStudioNames();
              listStaffName();
              listCategory();
              if(studio){
                console.log('ddd');
                listCoupleName();
              }
          }, [studio])
  );
  useFocusEffect(
            React.useCallback(() => {
                ListStudioJob();
            }, [CategoryData,Status,CoupleName,StaffName,studio,financialYearData])
  );
  const handleEdit = (item, x, y) => {
      SetSelectedJob(item);
      navigation.navigate('StaffWorkAdd', { selectedData: item });
  };
  const renderItem = ({ item, index }) => (
      <View
        style={{
          flexDirection: 'row',
          borderBottomWidth: 1,
          borderColor: '#ccc',
          backgroundColor: '#fff',
        }}
      >
        {/* Sr No */}
        <Text
          style={{
            width: 50,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {index + 1}
        </Text>

        {/* Staff Name */}
        <Text
          style={{
            width: 120,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {item.staff_name}
        </Text>

        {/* Studio Name */}
        <Text
          style={{
            width: 120,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {item.studio_name}
        </Text>

        {/* Couple Name */}
        <Text
          style={{
            width: 150,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {item.couple_name}
        </Text>

        {/* Work Type */}
        <Text
          style={{
            width: 180,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {item.work_detail}
        </Text>

    <Text
          style={{
            width: 120,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {item.job_start_date}
        </Text>

    <Text
          style={{
            width: 120,
            padding: 6,
            fontFamily: Fonts.Regular,
            fontSize: 12,
            borderRightWidth: 1,
            borderColor: '#ccc',
            textAlign: 'center',
            textAlignVertical: 'center',
          }}
        >
          {item.job_done_date}
        </Text>

        {/* Status */}
        <TouchableOpacity
          onPress={() => {
            setSelectedStatus(item.status);
            setStatusModalVisible(true);
            setSelectedJobId(item.work_id);
          }}
          style={{width: 120, borderRightWidth: 1, borderColor: '#ccc',paddingVertical:3,justifyContent:'center'}}>
                    <TouchableOpacity disabled style={{backgroundColor:item.status =='Pending'?'orange':item.status =='Work in Progress'?'#144bd6':item.status =='Edit Done'?'#ceb3a1':item.status =='Client Sent'?'#ff9f29':item.status =='Changes'?'#738086':item.status =='Changes Done'?'#f6dbe2':item.status =='Job Done'?'#69b190':'red',paddingVertical:5,paddingHorizontal:12,marginHorizontal:12,borderRadius:6}}>
                <Text style={{  fontSize: 12,fontFamily:Fonts.Regular,alignSelf:'center',text:'center',color:'white'}}>
                    {item.status}
                </Text>
              </TouchableOpacity>
        </TouchableOpacity>

        {/* Action */}
        <View
          style={{
            width: 150,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap:10
          }}
        >
                                    <TouchableOpacity
                                    style={{padding:2}}
                                      onPress={() => {
                                        setSelectedRecord(item);
                                        setModalVisible(true);
                                      }}>
                                      <FontAwesome name="eye" size={20} color="black" />
                                    </TouchableOpacity>
          <TouchableOpacity style={{ padding: 4 }} onPress={() => handleEdit(item)}>
            <FontAwesome name="edit" size={18} color="blue" />
          </TouchableOpacity>
          <TouchableOpacity style={{ padding: 4 }} onPress={() => {setShowDeleteModal(true);SetSelectedJob(item);}}> 
            <FontAwesome name="trash" size={18} color="red" />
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
        <Text style={{ width: 150, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc' ,textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize'}}>
          Couple Name
        </Text>
        <Text style={{ width: 180, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize' }}>
          Work Type
        </Text>
        <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize' }}>
          Job Start Date
        </Text>
        <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize' }}>
          Job Done Date
        </Text>
        <Text style={{ width: 120, paddingHorizontal: 6, fontFamily:Fonts.Semibold, fontSize: 12, borderRightWidth: 1, borderColor: '#ccc',textAlign:'center',textAlignVertical:'center' ,textTransform:'capitalize' }}>
          Status
        </Text>
        <Text style={{ width: 120, paddingHorizontal: 6, fontSize: 12 ,textAlign:'center',textAlignVertical:'center' ,fontFamily:Fonts.Semibold,}}>
          Action
        </Text>
      </View>
  );
  return (
    <View style={{ flex: 1 ,backgroundColor:'white'}}>
      <Header headername={"Manage Staff Work"} />

      {/* Row 2: Start Date + End Date */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          padding: 10,
        }}
      >
         <Dropdown
            style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 6,
                paddingHorizontal: 8,
                height: 40,
                width: "30%",
            }}
            placeholder="status"
            data={statusOptions}
            search={true}
            autoScroll={false}
            searchPlaceholder="Search status"
            inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:11}}
            labelField="label"
            valueField="value"
            value={Status}
            onChange={(item) => setStatus(item.value)}

            // Customize placeholder
            placeholderStyle={{
                fontSize: 12,       // placeholder font size
                color: "grey",
                fontFamily:Fonts.Regular
            }}

            // Customize selected text
            selectedTextStyle={{
                fontSize: 12,       // selected text font size
                color: "#000",
                fontFamily:Fonts.Regular
            }}
            renderItem={(item) => (
                <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                <Text style={{ fontSize: 12,  color: "#000" ,fontFamily:Fonts.Regular}}>
                    {item.label}
                </Text>
                </View>
            )}
        />

         <Dropdown
            style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 6,
                paddingHorizontal: 8,
                height: 40,
                width: "35%",
            }}
            placeholder="Staff"
            data={StaffNameOption}
            search={true}
            autoScroll={false}
            searchPlaceholder="staff name"
            inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:11}}
            labelField="label"
            valueField="value"
            value={StaffName}
            onChange={(item) => SetStaffName(item.value)}
            // Customize placeholder
            placeholderStyle={{
                fontSize: 12,       // placeholder font size
                color: "grey",
                fontFamily:Fonts.Regular
            }}

            // Customize selected text
            selectedTextStyle={{
                fontSize: 12,       // selected text font size
                color: "#000",
                fontFamily:Fonts.Regular
            }}
            renderItem={(item) => (
                <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                <Text style={{ fontSize: 12,  color: "#000" ,fontFamily:Fonts.Regular}}>
                    {item.label}
                </Text>
                </View>
            )}
        />
         <Dropdown
            style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 6,
                paddingHorizontal: 8,
                height: 40,
                width: "31%",
            }}
            placeholder="Category"
            data={data}
            labelField="label"
            valueField="value"
            value={CategoryData}
            onChange={(item) => SetCategoryData(item.value)}

            // Customize placeholder
            placeholderStyle={{
                fontSize: 12,       // placeholder font size
                color: "grey",
                fontFamily:Fonts.Regular
            }}

            // Customize selected text
            selectedTextStyle={{
                fontSize: 12,       // selected text font size
                color: "#000",
                fontFamily:Fonts.Regular
            }}
            renderItem={(item) => (
                <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                <Text style={{ fontSize: 12,  color: "#000" ,fontFamily:Fonts.Regular}}>
                    {item.label}
                </Text>
                </View>
            )}
        />
    
      </View>
      <View style={{flexDirection:'row',justifyContent:'space-between',marginHorizontal:10}}>
                {/* Dropdown */}
       <Dropdown
            style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 6,
                paddingHorizontal: 8,
                height: 40,
                width: "49%",
            }}
            placeholder="Studio"
            search={true}
                        autoScroll={false}
                        searchPlaceholder="Search Studio name"
                        inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
            data={studioOptions}
            labelField="label"
            valueField="value"
            value={studio}
            onChange={(item) => setStudio(item.value)}

            // Customize placeholder
            placeholderStyle={{
                fontSize: 12,       // placeholder font size
                color: "grey",
                fontFamily:Fonts.Regular
            }}

            // Customize selected text
            selectedTextStyle={{
                fontSize: 12,       // selected text font size
                color: "#000",
                fontFamily:Fonts.Regular
            }}
            renderItem={(item) => (
                <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                <Text style={{ fontSize: 12,  color: "#000" ,fontFamily:Fonts.Regular}}>
                    {item.label}
                </Text>
                </View>
            )}
        />
       
      
           {/* Dropdown */}
       <Dropdown
            style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 6,
                paddingHorizontal: 8,
                height: 40,
                width: "49%",
            }}
            placeholder="Couple Name"
            data={CoupleNameOption}
            search={true}
                        autoScroll={false}
                        searchPlaceholder="Search Couple name"
                        inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
            labelField="label"
            valueField="value"
            value={CoupleName}
            onChange={(item) => SetCoupleName(item.value)}

            // Customize placeholder
            placeholderStyle={{
                fontSize: 12,       // placeholder font size
                color: "grey",
                fontFamily:Fonts.Regular
            }}

            // Customize selected text
            selectedTextStyle={{
                fontSize: 12,       // selected text font size
                color: "#000",
                fontFamily:Fonts.Regular
            }}
            renderItem={(item) => (
                <View style={{ paddingVertical: 8, paddingHorizontal: 10 }}>
                <Text style={{ fontSize: 12,  color: "#000" ,fontFamily:Fonts.Regular}}>
                    {item.label}
                </Text>
                </View>
            )}
        />
      </View>

{loading ? (
         <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.appcolor} />
            </View>
):
    StudioList && StudioList.length > 0 ? (
        <ScrollView horizontal style={{ flex: 1, padding: 10 }}>
          <FlatList
          data={StudioList}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={ListHeader}
          />
      </ScrollView>):
      <Text style={{flex:1, textAlign: "center", marginTop: 20 }}>
      No Studio Jobs Found
    </Text>
  }
    <DeleteConfirmModal
            visible={showDeleteModal}
            title="Delete Category"
            message={`Are you sure you want to delete ${selecetdJob?.staff_name} Couple Booking ?`}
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
                  ['Staff Name', selectedRecord.staff_name],
                  ['Studio Name', selectedRecord.studio_name],
                  ['Couple Name', selectedRecord.couple_name],
                  ['Work Type', selectedRecord.category_name],
                  ['Description', selectedRecord.description],
                  ['Work Amount', selectedRecord.work_amount],
                  ['Job Start Date', selectedRecord.job_start_date],
                  ['Job Deliver Date', selectedRecord.job_done_date],
                  ['Approx Complete Date', selectedRecord.job_complete_date],
                  ['Work Details', selectedRecord.work_detail],
                  ['PC No', selectedRecord.pc_no],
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
                 onPress={() => {setModalVisible(false);handleEdit(selectedRecord)}}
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
            <Text style={{ fontFamily: Fonts.Regular, fontSize: 14 }}>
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

    <TouchableOpacity onPress={()=>navigation.navigate('StaffWorkAdd')} style={{justifyContent:'flex-end',backgroundColor:'black',paddingVertical:12,paddingHorizontal:5,marginBottom:3,alignItems:'center',marginHorizontal:8,borderRadius:10}}>
        <Text style={{color:'white',fontFamily:Fonts.Regular,fontSize:14}}>Add Staff Work</Text>
    </TouchableOpacity>
    </View>
  );
};

export default StaffWorkList;
const styles = StyleSheet.create({
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalBox: { width: '80%', backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    modalTitle: { fontSize: 16, fontFamily: Fonts.Regular, color: 'black' },
    popupBox: { position: 'absolute', gap: 10, backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
    popupOption: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    popupText: { fontSize: 16, fontFamily: Fonts.Medium, color: 'black' },
})