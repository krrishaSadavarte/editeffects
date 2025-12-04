import { View, Text, ScrollView, TouchableOpacity, Image, Modal, ActivityIndicator, TextInput, Alert, StyleSheet } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import { Colors, API, Fonts } from '../Commoncomponent/Constants'
import Header from '../Commoncomponent/Header'
import MyButton from '../Commoncomponent/MyButton'
import Feather from 'react-native-vector-icons/Feather';
import Fontisto from 'react-native-vector-icons/Fontisto';
import { Dropdown } from 'react-native-element-dropdown'
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal'
import AsyncStorage from '@react-native-async-storage/async-storage'

const StaffSalary = ({route}) => {
    const {data} = route.params || '';
    const [productmodal, setProductModal] = useState(false);
    const [addproduct, setAddProduct] = useState(null);
    const [StaffId, SetStaffId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [mainloading, setMainloading] = useState(false);
    const [Productlist, setProductlist] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [error, setError] = useState(null);
    const [amounterror, setAmounterror] = useState(null);
    const [modalvisible, setModalvisible] = useState(false);
    const [modalPosition, setModalPosition] = useState({ top: 0, right: 0 });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedType, setSelectedType] = useState("incentive"); // default
    const [inputValue, setInputValue] = useState("");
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
 useEffect(() => {
  const fetchId = async () => {
    try {
      const id = await AsyncStorage.getItem('admin_id');
      SetStaffId(id);
    } catch (error) {
      console.error("Error fetching admin_id:", error);
    }
  };

  fetchId();
}, []);

    const listProduct = async () => {
        console.log('StaffId',StaffId);
        setMainloading(true);
        const url = API.list_salary_type;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                staff_id:data.staff_id,
                financial_start_date:financialYearData.startDate,
                financial_end_date:financialYearData.endDate
            }),
        });
        const result = await response.json();
        if (result.code == "200") {
            setProductlist(result.payload);
        } else {
            setProductlist([]);
        }
        setMainloading(false);
    };
    useFocusEffect(
        React.useCallback(() => {
            if(StaffId){
                listProduct();
            }
        }, [StaffId,financialYearData])
    );

    const AddProduct = async () => {
      if (!inputValue && inputValue == 0) {
      setError("This field is required");
      return;
    }
    console.log('selectedType',selectedType);
        // setLoading(true);
        const url = API.add_salary_type;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                staff_id: StaffId,
                salary_type: selectedType,
                old_due: selectedType == 'incentive' ? inputValue: null,
                fix_salary: selectedType == 'fix salary' ? inputValue: null,
            }),
        });
    console.log('pp')

        const result = await response.json();
        console.log('res',result);
        if (result.code == "200") {
            setProductModal(false);
            setAddProduct('');
            setError('');
            setAmounterror('');
            listProduct();
        } else {
            console.log('error while adding Product');
        }
        // setLoading(false);
    };

    const UpdateProduct = async (id) => {
        setLoading(true);
        const url = API.update_salary_type;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                salary_id:id,
                staff_id: StaffId,
                salary_type: selectedType,
                old_due: selectedType == 'incentive' ? inputValue: null,
                fix_salary: selectedType == 'fix salary' ? inputValue: null,
            }),
        });
        const result = await response.json();
        if (result.code == "200") {
            listProduct();
            setProductModal(false);
            setAddProduct('');
            setSelectedProduct('');
            setError('');
            setAmounterror('');
            listProduct();
        } else {
            setError('error while adding Product');
        }
        setLoading(false);
    };

    const closeModal = () => {
        setSelectedProduct(null);
        setAddProduct('');
        setModalvisible(false);
    };

    const handleDelete = async (id) => {
        const url = API.delete_MWT;
        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                category_id: id,
            }),
        });
        const result = await response.json();
        if (result.code == "200") {
            closeModal();
            listProduct();
        } else {
            setProductlist([]);
            // Handle error if needed
        }
        setLoading(false);
    };
    const handleConfirmDelete = () => {
    handleDelete(selectedProduct.category_id); // your API call
    setShowDeleteModal(false); // close modal
    };

    const handleCancelDelete = () => {
    setShowDeleteModal(false);
    };
        
    const confirmDelete = () => {
    setShowDeleteModal(true);
    };
   const handleSave = async () => {
    if (!inputValue && inputValue == 0) {
      setError("This field is required");
      return;
    }

  if (selectedProduct) {
    console.log('update')
    // update flow
    await UpdateProduct(selectedProduct.salary_id);
  } else {
    console.log('add')

    // add new flow
    await AddProduct({
      salary_type: selectedType,
      old_due: selectedType === "incentive" ? inputValue : null,
      fix_salary: selectedType === "fix salary" ? inputValue : null,
    });
  }

  // reset
  listProduct();
  setSelectedProduct(null);
  setProductModal(false);
  setInputValue("");
  setSelectedType("incentive");
};

    return (
        <View style={styles.container}>
            <Header headername={data?.staff_name || ''}/>
            <View style={styles.content}>
                {mainloading ?
                 <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.appcolor} />
            </View>
                :
                <ScrollView keyboardShouldPersistTaps="handled">
                    {Productlist.length === 0 ? (
                        <Text style={styles.emptyText}>No data available</Text>
                    ) : (
                        Productlist.map((Product, index) => (
                            <View key={index} style={styles.card}>
                                <View style={styles.cardText}>
                                    <Text style={{ fontFamily: Fonts.Semibold }}>staff: <Text style={styles.cardTitle}>{Product.staff_name}</Text></Text>                                    
                                    <Text style={{ fontFamily: Fonts.Semibold }}>Salary Type: <Text style={styles.cardTitle}>{Product.salary_type}</Text></Text>                                    
                                    <Text style={{ fontFamily: Fonts.Semibold }}>Fix Salary: <Text style={styles.cardTitle}>{Product.fix_salary}</Text></Text>                                    
                                    <Text style={{ fontFamily: Fonts.Semibold }}>Old Due: <Text style={styles.cardTitle}>{Product.old_due}</Text></Text>  
                                    <Text style={{ fontFamily: Fonts.Semibold }}>Entry Date: <Text style={styles.cardTitle}>{Product.entry_date}</Text></Text>                                   
                                    </View>
                                    <View style={{flexDirection:'column',justifyContent:'space-between',alignItems:'center'}}>
                               <TouchableOpacity
                                    onPress={() => {
                                        setSelectedProduct(Product);
                                        setSelectedType(Product.salary_type); // pre-fill type
                                        setInputValue(
                                        Product.salary_type === "incentive"
                                            ? Product.old_due
                                            : Product.fix_salary
                                        ); // pre-fill value
                                        setProductModal(true);
                                    }}
                                    >
                                    <Feather name="edit" size={20} color={"black"} />
                                    </TouchableOpacity>
                                    </View>
                                
                            </View>
                        ))
                    )}
                </ScrollView>
}
            </View>
            <View style={{ justifyContent: 'flex-end', margin: 10 }}>
                <MyButton btnname={'Manage Staff Salary'} btnwidth={200} textcolor={Colors.btntext} fontfamily={Fonts.Bold} fontsize={14} runFunc={() => setProductModal(true)} />
            </View>

           <Modal visible={productmodal} transparent animationType="slide">
      <TouchableOpacity
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          justifyContent: "center",
          alignItems: "center",
        }}
        onPress={()=>setProductModal(false)}
      >
        <View
          style={{
            width: "85%",
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 20,
          }}
        >
          {/* Header */}
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <View>
              <Text style={{ fontSize: 16 ,fontfamily:Fonts.Medium }}>
                Staff Name: <Text style={{  fontfamily:Fonts.Regular ,fontsize:12}}>{data?.staff_name || ''}</Text>
              </Text>
              <Text style={{ fontSize: 16,marginTop: 5 ,fontfamily:Fonts.Medium }}>
                Number: <Text style={{ fontfamily:Fonts.Regular ,fontsize:12}}>{data?.whatsapp_number || ''}</Text>
              </Text>
            </View>
            <TouchableOpacity onPress={()=>setProductModal(false)}>
              <Feather name="x" size={22} color="black" />
            </TouchableOpacity>
          </View>

          {/* Radio Buttons */}
          <View style={{ flexDirection: "row", marginTop: 20 }}>
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center", marginRight: 20 }}
              onPress={() => setSelectedType("incentive")}
            >
              <View
                style={{
                  height: 20,
                  width: 20,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: "#333",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 6,
                }}
              >
                {selectedType === "incentive" && (
                  <View
                    style={{
                      height: 10,
                      width: 10,
                      borderRadius: 5,
                      backgroundColor: "#333",
                    }}
                  />
                )}
              </View>
              <Text>Incentive</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center" }}
              onPress={() => setSelectedType("fix salary")}
            >
              <View
                style={{
                  height: 20,
                  width: 20,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: "#333",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 6,
                }}
              >
                {selectedType === "fix salary" && (
                  <View
                    style={{
                      height: 10,
                      width: 10,
                      borderRadius: 5,
                      backgroundColor: "#333",
                    }}
                  />
                )}
              </View>
              <Text>fix salary</Text>
            </TouchableOpacity>
          </View>

          {/* Dynamic Input */}
          <Text style={{ marginTop: 20, fontSize: 14, color: "gray" }}>
            {selectedType === "incentive" ? "Old Due:" : "Salary Amount:"}
          </Text>
          <TextInput
            value={inputValue}
            onChangeText={(txt) => {
              setInputValue(txt);
              setError("");
            }}
            placeholder={
              selectedType === "incentive"
                ? "Enter Old Due"
                : "Enter Salary Amount"
            }
            placeholderTextColor={'grey'}
            style={{
              borderWidth: 1,
              borderColor: error ? "red" : "#ccc",
              borderRadius: 6,
              padding: 10,
              marginTop: 5,
            }}
            keyboardType="numeric"
          />
          {error ? (
            <Text style={{ color: "red", fontSize: 12, marginTop: 5 }}>
              {error}
            </Text>
          ) : null}

          {/* Actions */}
          {loading ? (
            <ActivityIndicator
              size="large"
              color="blue"
              style={{ marginTop: 20 }}
            />
          ) : (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginTop: 25,
              }}
            >
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "black",
                  padding: 12,
                  borderRadius: 6,
                  marginRight: 10,
                  alignItems: "center",
                }}
                onPress={handleSave}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "#ddd",
                  padding: 12,
                  borderRadius: 6,
                  alignItems: "center",
                }}
                onPress={()=>setProductModal(false)}
              >
                <Text style={{ color: "#333", fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
            <Modal visible={modalvisible} transparent animationType="slide">
                <TouchableOpacity onPress={() => closeModal()} style={styles.modalOverlay}>
                    <View onStartShouldSetResponder={() => true} style={[styles.popupBox, { top: modalPosition.top, left: modalPosition.left }]}>
                        <TouchableOpacity onPress={() => { setProductModal(true); setModalvisible(false); }} style={styles.popupOption}>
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
            <DeleteConfirmModal
            visible={showDeleteModal}
            title="Delete Category"
            message={`Are you sure you want to delete ${selectedProduct?.category_name} Category?`}
            onCancel={handleCancelDelete}
            onConfirm={handleConfirmDelete}
            />
        </View>
    )
}

export default StaffSalary

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { marginHorizontal: 10, flex: 1 },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontFamily: Fonts.Bold, fontSize: 14, color: 'black', alignSelf: 'center', marginTop: 100 },
    card: { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 10, padding: 10, borderColor: '#E0E0E0', borderWidth: 1, backgroundColor: Colors.white, marginTop: 10 },
    cardText: {width: '80%' },
    cardTitle: { fontFamily: Fonts.Medium, fontSize: 14, color:'black' },
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalBox: { width: '80%', backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    modalTitle: { fontSize: 16, fontFamily: Fonts.Regular, color: 'black' },
    asterisk: { color: 'red' },
    input: { borderWidth: 1, borderRadius: 5, padding: 10, color: 'black', fontFamily: Fonts.Regular },
    errorText: { fontFamily: Fonts.Regular, fontSize: 12, color: 'red', marginBottom: 10 },
    modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
    saveBtn: { width: 120, backgroundColor: Colors.buttonbgcolor, paddingVertical: 10, borderRadius: 20, alignItems: 'center' },
    saveText: { color: Colors.text, fontSize: 14, fontFamily: Fonts.Bold },
    cancelBtn: { width: 120, backgroundColor: Colors.white, paddingVertical: 10, borderRadius: 20, alignItems: 'center', borderColor: Colors.buttonbgcolor, borderWidth: 1 },
    cancelText: { color: 'black', fontSize: 14, fontFamily: Fonts.Bold },
    popupBox: { position: 'absolute', gap: 10, backgroundColor: Colors.white, paddingHorizontal: 20, paddingBottom: 20, paddingTop: 10, borderRadius: 10 },
    popupOption: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    popupText: { fontSize: 16, fontFamily: Fonts.Medium, color: 'black' },
});