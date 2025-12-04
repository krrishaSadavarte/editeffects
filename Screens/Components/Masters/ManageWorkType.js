import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  TextInput,
  Alert,
  StyleSheet,
  FlatList,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {Colors, API, Fonts} from '../Commoncomponent/Constants';
import Header from '../Commoncomponent/Header';
import MyButton from '../Commoncomponent/MyButton';
import Feather from 'react-native-vector-icons/Feather';
import Fontisto from 'react-native-vector-icons/Fontisto';

import {Dropdown} from 'react-native-element-dropdown';
import DeleteConfirmModal from '../Commoncomponent/DeleteConfirmModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ProductMaster = () => {
  const [productmodal, setProductModal] = useState(false);
  const [addproduct, setAddProduct] = useState(null);
  const [SelectedStatus, setSelectedStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mainloading, setMainloading] = useState(false);
  const [Productlist, setProductlist] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [error, setError] = useState(null);
  const [amounterror, setAmounterror] = useState(null);
  const [modalvisible, setModalvisible] = useState(false);
  const [modalPosition, setModalPosition] = useState({top: 0, right: 0});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [status, setStatus] = useState('Active'); // initialize from props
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
  const listProduct = async () => {
    setMainloading(true);
    const url = API.list_MWT;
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
    if (result.code == '200') {
      setProductlist(result.payload);
    } else {
      console.log('error while listing Product');
    }
    setMainloading(false);
  };
  useFocusEffect(
    React.useCallback(() => {
      listProduct();
    }, [financialYearData]),
  );

  const toggleStatus = async (id, status) => {
    const newStatus = status === 'Active' ? 'Deactive' : 'Active';
    setStatus(newStatus); // update UI instantly (optimistic update)
    console.log(newStatus);
    try {
      const response = await fetch(API.update_MWT_status, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          category_id: id,
          action: newStatus,
        }),
      });

      const result = await response.json();
      if (result.code == 200) {
        // revert if API failed
        console.log('done');
        setStatus(status);
        listProduct();
      }
    } catch (error) {
      setStatus(status); // revert if API error
      Alert.alert('Error', error.message);
    }
  };

  const AddProduct = async () => {
    let hasError = false;

    if (!addproduct || addproduct.trim() == '') {
      setError('Category name cannot be empty');
      hasError = true;
    } else {
      setError('');
    }
    if (hasError) return;

    setLoading(true);
    const url = API.add_MWT;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category_name: addproduct,
      }),
    });
    const result = await response.json();
    if (result.code == '200') {
      setProductModal(false);
      setAddProduct('');
      setError('');
      setAmounterror('');
      listProduct();
    } else {
      console.log('error while adding Product');
    }
    setLoading(false);
  };

  const UpdateProduct = async id => {
    let hasError = false;

    if (!addproduct || addproduct.trim() == '') {
      setError('Category name cannot be empty');
      hasError = true;
    } else {
      setError('');
    }

    if (hasError) return;
    setLoading(true);
    const url = API.update_MWT;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category_id: id,
        category_name: addproduct,
      }),
    });
    const result = await response.json();
    if (result.code == '200') {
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

  const openModal = (Product, x, y) => {
    setModalPosition({top: y - 15, left: x - 110});
    setSelectedProduct(Product);
    setSelectedStatus(Product.status?.toLowerCase());
    setAddProduct(Product.category_name);
    setModalvisible(true);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setAddProduct('');
    setModalvisible(false);
  };

  const handleDelete = async id => {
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
    if (result.code == '200') {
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
  // ✅ Table Header
const renderHeader = () => (
  <View style={[styles.row, styles.headerRow]}>
    <Text style={[styles.cell, styles.headerText, { width: 50 }]}>Sr.No</Text>
    <Text style={[styles.cell, styles.headerText, { flex: 1 }]}>Category</Text>
    <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Status</Text>
    <Text style={[styles.cell, styles.headerText, { width: 120 }]}>Actions</Text>
  </View>
);

// ✅ Table Row
const renderProduct = ({ item, index }) => (
  <View style={styles.row}>
    {/* Sr No */}
    <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>

    {/* Category */}
    <Text style={[styles.cell, { flex: 1 }]}>{item.category_name}</Text>

    {/* Status */}
    <View style={[styles.cell, { width: 120, justifyContent: 'center', alignItems: 'center' }]}>
      <TouchableOpacity onPress={() => toggleStatus(item.category_id, item.status)}>
        <Fontisto
          name={item.status === 'Active' ? 'toggle-on' : 'toggle-off'}
          size={28}
          color={item.status === 'Active' ? 'green' : 'red'}
        />
      </TouchableOpacity>
    </View>

    {/* Actions */}
    <View
      style={[
        styles.cell,
        {
          width: 120,
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
        },
      ]}
    >
      {/* Edit */}
      <TouchableOpacity
        onPress={(e) => {
        setAddProduct(item.category_name);
         setProductModal(true);setModalvisible(false);
        }}
        style={{ marginHorizontal: 6 }}
      >
        <Feather name="edit" size={18} color="blue" />
      </TouchableOpacity>

      {/* Delete */}
      <TouchableOpacity
        onPress={(e) => {
         confirmDelete();setModalvisible(false); setSelectedProduct(item);
        }}
        style={{ marginHorizontal: 6 }}
      >
        <Feather name="trash-2" size={18} color="red" />
      </TouchableOpacity>
    </View>
  </View>
);
  return (
    <View style={styles.container}>
      <Header headername="Manage Work Type" />
      <View style={styles.content}>
        {mainloading ? (
          <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator size="large" color={Colors.appcolor} />
          </View>
        ) : (
          <ScrollView keyboardShouldPersistTaps="handled">
            {Productlist.length === 0 ? (
              <Text style={styles.emptyText}>No Product available</Text>
            ) : (
              <ScrollView horizontal>
                <FlatList
                  data={Productlist}
                  keyExtractor={(item, index) => index.toString()}
                  ListHeaderComponent={renderHeader}
                  renderItem={renderProduct}
                />
              </ScrollView>
            )}
          </ScrollView>
        )}
      </View>
      <View style={{justifyContent: 'flex-end', margin: 10}}>
        <MyButton
          btnname={'Add Work Type'}
          btnwidth={200}
          textcolor={Colors.btntext}
          fontfamily={Fonts.Bold}
          fontsize={14}
          runFunc={() => setProductModal(true)}
        />
      </View>

      <Modal visible={productmodal} transparent animationType="slide">
        <TouchableOpacity
          onPress={() => {
            setProductModal(false);
            setAddProduct('');
            setError('');
            setAmounterror('');
          }}
          style={styles.modalOverlay}>
          <View onStartShouldSetResponder={() => true} style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Category<Text style={styles.asterisk}>*</Text>
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setProductModal(false);
                  setAddProduct('');
                  setError('');
                  setAmounterror('');
                }}>
                <Feather name="x" size={20} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <Text style={{fontFamily: Fonts.Medium, fontSize: 12, color: 'gray'}}>Category Name:</Text>
            <TextInput
              placeholder="Enter Category"
              placeholderTextColor={'grey'}
              value={addproduct}
              onChangeText={setAddProduct}
              style={[
                styles.input,
                {
                  borderColor: error ? 'red' : '#ccc',
                  marginBottom: error ? 5 : 20,
                },
              ]}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            {loading ? (
              <ActivityIndicator size="large" color={Colors.appcolor} />
            ) : (
              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={() => {
                    if (!selectedProduct) AddProduct();
                    else {
                      UpdateProduct(selectedProduct.category_id);
                      setModalvisible(false);
                    }
                  }}
                  style={styles.saveBtn}>
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => {setProductModal(false); setAddProduct(''); setError(''); setAmounterror(''); setSelectedProduct(null); }} style={styles.cancelBtn}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      <Modal visible={modalvisible} transparent animationType="slide">
        <TouchableOpacity onPress={() => closeModal()} style={styles.modalOverlay}>
          <View onStartShouldSetResponder={() => true} style={[styles.popupBox,{top: modalPosition.top, left: modalPosition.left}]}>
            <TouchableOpacity onPress={() => {setProductModal(true);setModalvisible(false);}} style={styles.popupOption}>
              <Feather name="edit" size={20} color={'black'} />
              <Text style={styles.popupText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {confirmDelete();setModalvisible(false);}} style={styles.popupOption}>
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
  );
};

export default ProductMaster;

const styles = StyleSheet.create({
  container: {flex: 1},
  content: {marginHorizontal: 10, flex: 1},
  loader: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  emptyText: {
    fontFamily: Fonts.Bold,
    fontSize: 12,
    color: Colors.ICON,
    alignSelf: 'center',
    marginTop: 100,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 10,
    padding: 10,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    backgroundColor: Colors.white,
    marginTop: 10,
  },
  cardText: {width: '80%'},
  cardTitle: {fontFamily: Fonts.Medium, fontSize: 12, color: 'black'},
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: {
    width: '80%',
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    borderRadius: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {fontSize: 16, fontFamily: Fonts.Regular, color: 'black'},
  asterisk: {color: 'red'},
  input: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    color: 'black',
    fontFamily: Fonts.Regular,
  },
  errorText: {
    fontFamily: Fonts.Regular,
    fontSize: 12,
    color: 'red',
    marginBottom: 10,
  },
  modalActions: {flexDirection: 'row', justifyContent: 'space-between'},
  saveBtn: {
    width: 120,
    backgroundColor: Colors.buttonbgcolor,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
  },
  saveText: {color: Colors.text, fontSize: 12, fontFamily: Fonts.Bold},
  cancelBtn: {
    width: 120,
    backgroundColor: Colors.white,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    borderColor: Colors.buttonbgcolor,
    borderWidth: 1,
  },
  cancelText: {color: 'black', fontSize: 12, fontFamily: Fonts.Bold},
  popupBox: {
    position: 'absolute',
    gap: 10,
    backgroundColor: Colors.white,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    borderRadius: 10,
  },
  popupOption: {flexDirection: 'row', gap: 10, alignItems: 'center'},
  popupText: {fontSize: 16, fontFamily: Fonts.Medium, color: 'black'},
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
    fontSize: 10,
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
