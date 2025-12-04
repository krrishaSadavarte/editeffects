import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Platform,
  ScrollView,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import DateTimePicker from "@react-native-community/datetimepicker";
import Header from "../Commoncomponent/Header";
import { API, Fonts } from "../Commoncomponent/Constants";
import { useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome"; // or Ionicons, MaterialIcons, etc.
import AsyncStorage from "@react-native-async-storage/async-storage";

const StaffWorkAdd = ({navigation,route}) => {
  const {selectedData} = route.params || '';
  console.log(selectedData,'aa');
  const [Type, setType] = useState(null);
  const [studio, setStudio] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState({
    field: "",
    visible: false,
  });
  const [dates, setDates] = useState({
    jobReceive: null,
    delivery: null,
    reminder: null,
  });

  const [form, setForm] = useState({
    coupleName: "",
    description: "",
    Amount: "",
    PCNo : ""
  });

  const [errors, setErrors] = useState({});
  const [StaffName , SetStaffName] = useState(null);
  const [StaffType , SetStafftype] = useState(null);
  const [StaffNameOption , SetStaffNameOption] = useState([]);
  const [CoupleName , SetCoupleName] = useState(null);
  const [CoupleDes, SetCoupleDes] = useState("");   //
  const [CoupleNameOption , SetCoupleNameOption] = useState([]);
  const [CategoryOption , SetCategoryOption] = useState([]);
  const [Category , SetCategory] = useState(null);

  const TypeOptions = [
    { label: "Wedding", value: "Wedding" },
    { label: "Pre-Wedding", value: "Pre Wedding" },
  ];
  const [studioOptions,SetstudioOptions] = useState([]);
  const [data,setData] = useState([]);
  const [selectedStudioData, setSelectedStudioData] = useState({});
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
  if (selectedData) {
    // Pre-fill dropdowns
    setType(selectedData.category || null);
    setStudio(selectedData.studio_name_id || null);
    SetCoupleName(selectedData.couple_name_id || null);
    SetCategory(selectedData.categorys || null);
    SetCoupleDes(selectedData.work_detail || "");
    SetStaffName(selectedData.staff_name_id || null);

    // Pre-fill couple, description, amount, pc no
    setForm({
      coupleName: selectedData.couple_name || "",
      description: selectedData.description || "",
      Amount: selectedData.work_amount || "",
      PCNo: selectedData.pc_no || "",
    });

    // ✅ Store API dates as strings in dd-MM-yyyy format
    setDates({
      jobstartdate: selectedData.job_start_date || "",
      jobdonedate: selectedData.job_done_date || "",
      approxcompletedate: selectedData.job_complete_date || "",
    });
  }
}, [selectedData]);


   const listStudioNames = async() => {
       const url = API.list_studio;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
                financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      const data = result.payload;
      setData(result.payload)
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
      body: JSON.stringify({ 
                financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      const data = result.payload;
      setData(result.payload)
       // Map API → Dropdown format
      const formatted = data.map((item) => ({
        label: item.staff_name, // what to display
        value: item.staff_id,   // what you store
        type:  item.salary_type
      }));
    SetStaffNameOption(formatted);
    } else {
      console.log('Error while submitting package');
    }
    
  };
  const listCoupleName = async() => {
    const url = API.list_couple_name;
    console.log(Type,studio,selectedStudioData.studio_id);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ category : Type , studio_id :studio ,financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate}),
    });
    const result = await response.json();
    if (result.code == 200) {
      const data = result.payload;
      setData(result.payload)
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
      body: JSON.stringify({
        financial_start_date:financialYearData.startDate,
        financial_end_date:financialYearData.endDate
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      const data = result.payload;
      setData(result.payload)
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
    useFocusEffect(
          React.useCallback(() => {
              listStudioNames();
              listStaffName();
              listCategory();

              if(Type){
                listCoupleName();
              }
          }, [Type,financialYearData])
      );
  

    const disabledFields = [
    "Job Details.",
    ];

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === "android" && event.type === "dismissed") {
      setShowDatePicker({ field: "", visible: false });
      return;
    }

    setShowDatePicker({ field: "", visible: false });

    if (selectedDate) {
      const day = selectedDate.getDate().toString().padStart(2, "0");
      const month = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
      const year = selectedDate.getFullYear();

      const formatted = `${day}-${month}-${year}`;

      setDates((prev) => ({ ...prev, [showDatePicker.field]: formatted }));
    }
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    if (typeof dateStr !== "string") {
      // case: if accidentally Date object comes from picker
      return dateStr.toLocaleDateString("en-GB"); // dd-MM-yyyy
    }
    return dateStr; // already dd-MM-yyyy from API
  };

  const validate = () => {
    let newErrors = {};
    if (!Type) newErrors.Type = "Please select a Type";
    if (!StaffName) newErrors.StaffName = "Please select a Staff";
    if (!studio) newErrors.studio = "Please select a studio";
    if (!CoupleName) newErrors.CoupleName = "Please select a Couple Name";
    if (!Category) newErrors.Category = "Please select a Category";
    if (!dates.jobstartdate) newErrors.jobstartdate = "Job Start Date is required";
    if (!dates.jobdonedate) newErrors.jobdonedate = "Job Done Date is required";
    if (!dates.approxcompletedate) newErrors.approxcompletedate = "Approx Complete Date is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (!form.Amount.trim() && form.Amount == 0) newErrors.Amount = "Amount is required";
    if (!form.PCNo.trim()) newErrors.PCNo = "P.C.No is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async() => {
    if (validate()) {
      console.log('ee')
       const url = API.add_staff_work;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        staff_name_id: StaffName,
        studio_name_id: studio,
        couple_name_id: CoupleName,
        categorys: Category,
        description: form.description,
        work_amount:form.Amount,
        job_start_date: dates.jobstartdate?.toISOString().split("T")[0] || "",
        job_done_date: dates.jobdonedate?.toISOString().split("T")[0] || "",
        job_complete_date: dates.approxcompletedate?.toISOString().split("T")[0] || "",
        pc_no: form.PCNo,
        work_detail: CoupleDes,
      }),
    });
    console.log('hhh')
    const result = await response.json();
    if (result.code == 200) {
    console.log('pp')

      navigation.goBack();
    } else {
      console.log('Error while submitting package');
    }
    }
  };
  const handleUpdate = async () => {
    try {
      const url = API.update_staff_work;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          work_id: selectedData.work_id,
          staff_name_id: StaffName,
          studio_name_id: studio,
          couple_name_id: CoupleName,
          categorys: Category,
          description: form.description,
          work_amount: form.Amount,
          job_start_date:
            typeof dates.jobstartdate === "string"
              ? dates.jobstartdate
              : dates.jobstartdate?.toISOString().split("T")[0] || "",
          job_done_date:
            typeof dates.jobdonedate === "string"
              ? dates.jobdonedate
              : dates.jobdonedate?.toISOString().split("T")[0] || "",
          job_complete_date:
            typeof dates.approxcompletedate === "string"
              ? dates.approxcompletedate
              : dates.approxcompletedate?.toISOString().split("T")[0] || "",
          pc_no: form.PCNo,
          work_detail: CoupleDes,
        }),
      });

      // Check raw response
      const text = await response.text();
      // Try parse JSON safely
      let result;
      try {
        result = JSON.parse(text);
      } catch (err) {
        console.error("Response is not valid JSON:", err);
        return;
      }
      if (result.code == 200) {
        navigation.goBack();
      } else {
        console.log("Error while submitting package");
      }
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <Header headername={selectedData ? "Update Staff Work":"Add Staff Work"} />
      <ScrollView style={{ marginBottom: 20 }}>
        <View style={{ marginHorizontal: 6 }}>
          {/* staff name */}
           <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Staff Name 
          </Text>
          <Dropdown
            style={{
              height: 40,
              borderColor: errors.Type ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
            }}
            data={StaffNameOption}
            labelField="label"
            valueField="value"
            search={true}
            autoScroll={false}
            searchPlaceholder="Search staff name"
            inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
            placeholder="Select Staff Name"
            placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            value={StaffName}
            onChange={(item) => {
                SetStaffName(item.value);   // store ID
                SetStafftype(item.type);      // store description
            }}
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
          {errors.Type && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.Type}</Text>
          )}

           {/* Studio Dropdown */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Studio Name
          </Text>
          <Dropdown
            style={{
              height: 40,
              borderColor: errors.studio ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              backgroundColor: !StaffName ? "#f0f0f0" : "#fff",
            }}
            data={studioOptions}
            search={true}
            autoScroll={false}
            searchPlaceholder="Search Studio name"
            inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
            labelField="label"
            valueField="value"
            placeholder="Select Studio"
            placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            value={studio}
           onChange={(item) => {
            setStudio(item.value); // studio_id
            const studioInfo = data.find((s) => s.studio_id === item.value);
            if (studioInfo) {
              setSelectedStudioData(studioInfo);
            }
          }}
            disable={!StaffName}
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
          {errors.studio && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.studio}</Text>
          )}
          {/* Type Dropdown */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Type
          </Text>
          <Dropdown
            style={{
              height: 40,
              borderColor: errors.Type ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              backgroundColor: !studio ? "#f0f0f0" : "#fff",
            }}
            data={TypeOptions}
            labelField="label"
            valueField="value"
            placeholder="Select Type"
            placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            value={Type}
            disable={!studio}
            onChange={(item) => setType(item.value)}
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
          {errors.Type && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.Type}</Text>
          )}

         {/* Type Dropdown */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Couple Name
          </Text>
          <Dropdown
            style={{
              height: 40,
              borderColor: errors.Type ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              backgroundColor: !Type ? "#f0f0f0" : "#fff",
            }}

            data={CoupleNameOption}
            labelField="label"
            valueField="value"
            search={true}
            autoScroll={false}
            searchPlaceholder="Search Couple name"
            inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
            placeholder="Select Couple Name"
            placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            value={CoupleName}
            disable={!Type}
            onChange={(item) => {
                SetCoupleName(item.value);   // store ID
            }}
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
          {errors.coupleName && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.coupleName}</Text>
          )}

 {/* Type Dropdown */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Category
          </Text>
          <Dropdown
            style={{
              height: 40,
              borderColor: errors.Type ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              backgroundColor: !CoupleName ? "#f0f0f0" : "#fff",
            }}

            data={CategoryOption}
            labelField="label"
            valueField="value"
            placeholder="Select Category"
            search={true}
            autoScroll={false}
            searchPlaceholder="Search Category"
            inputSearchStyle={{color:'black',fontFamily:Fonts.Regular ,fontSize:12}}
            placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            value={Category}
            disable={!CoupleName}
            onChange={(item) => {
                SetCategory(item.value);   // store ID
            }}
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
          {errors.Category && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.Category}</Text>
          )}
          {/* Date Pickers */}
          {[
            { key: "jobstartdate", label: "Job Start Date" },
            { key: "jobdonedate", label: "Job Done Date" },
            { key: "approxcompletedate", label: "approx Complete Date" },
          ].map((item) => (
            <View key={item.key} style={{ marginTop: 10 }}>
            <Text style={{ fontFamily: Fonts.Medium, fontSize: 14 }}>
                {item.label}
            </Text>

            <TouchableOpacity
                style={{
                height: 40,
                borderColor: errors[item.key] ? "red" : "#ccc",
                borderWidth: 1,
                borderRadius: 8,
                paddingHorizontal: 10,
                marginTop: 6,
                flexDirection: "row", // 🔹 row layout
                justifyContent: "space-between", // text left, icon right
                alignItems: "center",
                }}
                onPress={() =>
                setShowDatePicker({ field: item.key, visible: true })
                }
            >
                <Text
                style={{
                    fontFamily: Fonts.Medium,
                    fontSize: 14,
                    color: dates[item.key] ? "black" : "grey",
                }}
                >
                 {dates[item.key] 
    ? formatDate(dates[item.key]) 
    : `Select ${item.label}`}

                </Text>

                {/* 🔹 Calendar icon at end */}
                <Icon name="calendar" size={18} color="#555" />
            </TouchableOpacity>

            {errors[item.key] && (
                <Text style={{ color: "red", fontSize: 12 }}>
                {errors[item.key]}
                </Text>
            )}
            </View>
          ))}

          {showDatePicker.visible && (
            <DateTimePicker
              value={new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              onChange={handleDateChange}
            />
          )}

          {/* Description */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Description
          </Text>
          <TextInput
            style={{
              height: 80,
              borderColor: errors.description ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              textAlignVertical: "top",
              color: "black",
            }}
            placeholder="Description"
            placeholderTextColor="grey"
            value={form.description}
            onChangeText={(t) => setForm({ ...form, description: t })}
            multiline
          />
          {errors.description && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.description}</Text>
          )}

          {/* Amount */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Amount
          </Text>
          <TextInput
                style={{
                    height: 40,
                    borderColor: errors.Amount ? "red" : "#ccc",
                    borderWidth: 1,
                    borderRadius: 8,
                    paddingHorizontal: 10,
                    marginTop: 6,
                    color: "black",
                    fontFamily: Fonts.Medium,
                    fontSize: 14,
                    backgroundColor: StaffType === "fix salary" ? "#f0f0f0" : "white", // optional: greyed out
                }}
                placeholder="Amount"
                placeholderTextColor="grey"
                value={form.Amount}
                editable={StaffType !== "fix salary"} // 🔹 disable when fixed
                onChangeText={(t) => setForm({ ...form, Amount: t })}
                />
          {errors.Amount && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.Amount}</Text>
          )}

           {/* Amount */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            P.C No
          </Text>
          <TextInput
            style={{
              height: 40,
              borderColor: errors.Amount ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              color: "black",
              fontFamily: Fonts.Medium,
              fontSize: 14,
            }}
            placeholder="P.C.No"
            placeholderTextColor="grey"
            value={form.PCNo}
            onChangeText={(t) => setForm({ ...form, PCNo: t })}
          />
          {errors.PCNo && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.PCNo}</Text>
          )}

           {/* Disabled Fields */}
          {disabledFields.map((field, index) => (
            <View key={index} style={{ marginTop: 10 }}>
              <Text style={{ fontFamily: Fonts.Medium, fontSize: 14 }}>{field}</Text>
              <TextInput
                style={{
                  height: 40,
                  borderColor: "#ccc",
                  borderWidth: 1,
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  marginTop: 6,
                  backgroundColor: "#f0f0f0",
                  color: "black",
                }}
                placeholder={field}
                value={CoupleDes}
                placeholderTextColor="grey"
                editable={false}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={selectedData ? handleUpdate :handleSave}
        style={{
          justifyContent: "flex-end",
          backgroundColor: "black",
          paddingVertical: 12,
          paddingHorizontal: 5,
          marginBottom: 3,
          alignItems: "center",
          marginHorizontal: 8,
          borderRadius: 10,
        }}
      >
        <Text
          style={{
            color: "white",
            fontFamily: Fonts.Regular,
            fontSize: 14,
          }}
        >
          {selectedData? "Update Staff Work":"Add Staff Work"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default StaffWorkAdd;