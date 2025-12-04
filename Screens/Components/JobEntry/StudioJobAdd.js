import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import DateTimePicker from "@react-native-community/datetimepicker";
import Header from "../Commoncomponent/Header";
import { API, Fonts } from "../Commoncomponent/Constants";
import { useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/FontAwesome"; // or MaterialIcons / Ionicons
import AsyncStorage from "@react-native-async-storage/async-storage";

const StudioJobAdd = ({navigation,route}) => {
  const {selectedData} = route.params || '';
  console.log('selectedData',selectedData)
  const [category, setCategory] = useState(null);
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
    location: "",
  });

  const [errors, setErrors] = useState({});

  const categoryOptions = [
    { label: "Wedding", value: "Wedding" },
    { label: "Pre-Wedding", value: "Pre Wedding" },
  ];
  // const studioOptions = [
  //   { label: "Studio A", value: "studio_a" },
  //   { label: "Studio B", value: "studio_b" },
  // ];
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
    setCategory(selectedData.category || null);
    setStudio(selectedData.studio_id || null);

    // Pre-fill studio details
    setSelectedStudioData({
      whatsapp_number: selectedData.whatsapp_number || "",
      alternative_number: selectedData.alternative_number || "",
      studio_email: selectedData.email || "",
      studio_address: selectedData.studio_address || "",
      studio_reference: selectedData.reference_by || "",
      instagram_id: selectedData.instagram_id || "",
    });

    // Pre-fill couple, description, location
    setForm({
      coupleName: selectedData.couple_name || "",
      description: selectedData.description || "",
      location: selectedData.row_data_copy_location || "",
    });

    // Pre-fill dates
    // in useEffect
setDates({
  jobReceive: selectedData.job_receliving_date || null, // keep string
  delivery: selectedData.job_deliver_date || null,
  reminder: selectedData.reminder_date || null,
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

    useFocusEffect(
          React.useCallback(() => {
              listStudioNames()
          }, [financialYearData])
      );
  
const disabledFieldKeys = {
  "WhatsApp No.": "whatsapp_number",
  "Alternative No.": "alternative_number",
  "Email": "studio_email",
  "Studio Address": "studio_address",
  "Reference By": "studio_reference",
  "Instagram ID": "instagram_id",
};


const disabledFields = [
  "WhatsApp No.",
  "Alternative No.",
  "Email",
  "Studio Address",
  "Reference By",
  "Instagram ID",
];

 const handleDateChange = (event, selectedDate) => {
  if (Platform.OS === "android") {
    if (event.type === "dismissed") {
      setShowDatePicker({ field: "", visible: false });
      return;
    }
  }

  setShowDatePicker({ field: "", visible: false });

  if (selectedDate) {
    const day = selectedDate.getDate().toString().padStart(2, "0");
    const month = (selectedDate.getMonth() + 1).toString().padStart(2, "0");
    const year = selectedDate.getFullYear();

    const formatted = `${day}-${month}-${year}`;

    // Save formatted string instead of Date object
    setDates((prev) => ({ ...prev, [showDatePicker.field]: formatted }));
  }
};


  const validate = () => {
    let newErrors = {};
    if (!category) newErrors.category = "Please select a category";
    if (!studio) newErrors.studio = "Please select a studio";
    if (!form.coupleName.trim()) newErrors.coupleName = "Couple Name is required";
    if (!dates.jobReceive) newErrors.jobReceive = "Job Receive Date is required";
    if (!dates.delivery) newErrors.delivery = "Delivery Date is required";
    if (!dates.reminder) newErrors.reminder = "Reminder Date is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    console.log('newErrors',newErrors)
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  if (typeof dateStr !== "string") {
    // case: if accidentally Date object comes from picker
    return dateStr.toLocaleDateString("en-GB"); // dd-MM-yyyy
  }
  return dateStr; // already dd-MM-yyyy from API
};

  const handleSave = async() => {
    if (validate()) {
      console.log('ee')
       const url = API.add_studio_job;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        category: category,
        studio_id: studio,
        whatsapp_number: selectedStudioData?.whatsapp_number || "",
        alternative_number: selectedStudioData?.alternative_number || "",
        email: selectedStudioData?.studio_email || "",
        studio_address: selectedStudioData?.studio_address || "",
        reference_by: selectedStudioData?.studio_reference || "",
        instagram_id: selectedStudioData?.instagram_id || "",
        couple_name: form.coupleName,
        job_receliving_date: dates.jobReceive?.toISOString().split("T")[0] || "",
        job_deliver_date: dates.delivery?.toISOString().split("T")[0] || "",
        reminder_date: dates.reminder?.toISOString().split("T")[0] || "",
        description: form.description,
        row_data_copy_location: form.location,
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
const handleUpdate = async() => {
    const url = API.update_studio_job;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id:selectedData.id,
        category: category,
        studio_id: studio,
        whatsapp_number: selectedStudioData?.whatsapp_number || "",
        alternative_number: selectedStudioData?.alternative_number || "",
        email: selectedStudioData?.studio_email || "",
        studio_address: selectedStudioData?.studio_address || "",
        reference_by: selectedStudioData?.studio_reference || "",
        instagram_id: selectedStudioData?.instagram_id || "",
        couple_name: form.coupleName,
          job_receliving_date:
        typeof dates.jobReceive === "string"
          ? dates.jobReceive
          : dates.jobReceive?.toISOString().split("T")[0] || "",

      job_deliver_date:
        typeof dates.delivery === "string"
          ? dates.delivery
          : dates.delivery?.toISOString().split("T")[0] || "",

      reminder_date:
        typeof dates.reminder === "string"
          ? dates.reminder
          : dates.reminder?.toISOString().split("T")[0] || "",
        description: form.description,
        row_data_copy_location: form.location,
      }),
    });
    const result = await response.json();
    if (result.code == 200) {
      navigation.goBack();
    } else {
      console.log('Error while submitting package');
    }
    
  };
  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <Header headername={selectedData ? "Update Studio Job":"Add Studio Job"} />
      <ScrollView style={{ marginBottom: 20 }}>
        <View style={{ marginHorizontal: 6 }}>
          {/* Category Dropdown */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Category
          </Text>
          <Dropdown
            style={{
              height: 40,
              borderColor: errors.category ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
            }}
            data={categoryOptions}
            labelField="label"
            valueField="value"
            placeholder="Select Category"
            placeholderStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            selectedTextStyle={{ fontFamily: Fonts.Medium, fontSize: 14 }}
            value={category}
            onChange={(item) => setCategory(item.value)}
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
          {errors.category && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.category}</Text>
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
            backgroundColor: !category ? "#f0f0f0" : "#fff",
          }}
          containerStyle={{ maxHeight: 250 }}  // 👈 add this
          data={studioOptions}
          labelField="label"
          valueField="value"
          showsVerticalScrollIndicator={true}
          search={true}
          autoScroll={false}
          searchPlaceholder="Search Studio name"
          inputSearchStyle={{
            color: 'black',
            fontFamily: Fonts.Regular,
            fontSize: 12,
          }}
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
          disable={!category}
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
                value={selectedStudioData?.[disabledFieldKeys[field]] || ""}
                placeholderTextColor="grey"
                editable={false}
              />
            </View>
          ))}

          {/* Couple Name */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Couple Name
          </Text>
          <TextInput
            style={{
              height: 40,
              borderColor: errors.coupleName ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              color: "black",
            }}
            placeholder="Couple Name"
            placeholderTextColor="grey"
            value={form.coupleName}
            onChangeText={(t) => setForm({ ...form, coupleName: t })}
          />
          {errors.coupleName && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.coupleName}</Text>
          )}

          {/* Date Pickers */}

{[ 
  { key: "jobReceive", label: "Job Receive Date" },
  { key: "delivery", label: "Delivery Date" },
  { key: "reminder", label: "Reminder Date" },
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
        flexDirection: "row",
        justifyContent: "space-between",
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
      ? formatDate(dates[item.key]) // ✅ safe formatting
      : `Select ${item.label}`}
      </Text>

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

          {/* Location */}
          <Text style={{ marginTop: 10, fontFamily: Fonts.Medium, fontSize: 14 }}>
            Location
          </Text>
          <TextInput
            style={{
              height: 40,
              borderColor: errors.location ? "red" : "#ccc",
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 10,
              marginTop: 6,
              color: "black",
              fontFamily: Fonts.Medium,
              fontSize: 14,
            }}
            placeholder="Location"
            placeholderTextColor="grey"
            value={form.location}
            onChangeText={(t) => setForm({ ...form, location: t })}
          />
          {errors.location && (
            <Text style={{ color: "red", fontSize: 12 }}>{errors.location}</Text>
          )}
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
          {selectedData? "Update Studio Job":"Add Studio Job"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default StudioJobAdd;
