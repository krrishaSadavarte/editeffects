import React, { useEffect, useState } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { ActivityIndicator, View } from 'react-native'
import { Colors } from '../Components/Commoncomponent/Constants'
import Login from '../Components/Login'
import Dashboard from '../Components/Dashboard'
import StaffAdd from '../Components/StaffMaster/StaffAdd'
import StaffDetail from '../Components/StaffMaster/StaffDetail'
import StaffList from '../Components/StaffMaster/StaffList'
import AsyncStorage from '@react-native-async-storage/async-storage'
import ProductMaster from '../Components/Masters/ManageWorkType'
import PackageAdd from '../Components/Masters/StudioAdd'
import Packagelist from '../Components/Masters/StudioList'
import DrawerNavigation from '../Components/Commoncomponent/DrawerNavigation'
import ListExpense from '../Components/Expense/ListExpense'
import AddExpense from '../Components/Expense/AddExpense'
import StaffSalary from '../Components/StaffMaster/StaffSalary'
import StudioJobAdd from '../Components/JobEntry/StudioJobAdd'
import StudioJobList from '../Components/JobEntry/StudioJobList'
import StaffWorkAdd from '../Components/JobEntry/StaffWorkAdd'
import StaffWorkList from '../Components/JobEntry/StaffWorkList'
import StaffReport from '../Components/ReportCard/StaffReport'
import JobReport from '../Components/ReportCard/JobReport'
import MonthReport from '../Components/ReportCard/MonthReport'
import StaffPayment from '../Components/SalaryPayment/StaffPayment'
import DetailStaffPayment from '../Components/SalaryPayment/DetailStaffPayment'
import FinancialYear from '../Components/FinancialYear'
import AddSalary from '../Components/SalaryPayment/AddSalary'
import ListSalary from '../Components/SalaryPayment/SalaryList'
import PDFPreviewScreen from '../Components/SalaryPayment/PDFPreviewScreen'
import ListJobPayment from '../Components/Payment/ListJobPayment'
import ListPayment from '../Components/Payment/ListPayment'
import DetailJobPayment from '../Components/Payment/DetailJobPayment'

const MainStack = () => {
  const stack = createStackNavigator();
  const [initialRoute, setInitialRoute] = useState(null);

 useEffect(() => {
  const checkInitialSetup = async () => {
    try {
      const id = await AsyncStorage.getItem('admin_id');
      if (id) {
        setInitialRoute('Dashboard');
      } else {
        setInitialRoute('Login');
      }
    } catch (error) {
      console.error('Error checking initial setup:', error);
      setInitialRoute('Login');
    }
  };

  if (!initialRoute) {
    checkInitialSetup();
  }
}, [initialRoute]);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.appcolor} />
      </View>
    );
  }
  return (
    <NavigationContainer>
        <stack.Navigator initialRouteName={initialRoute}>
          <stack.Screen name='Login' component={Login} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='Dashboard' component={Dashboard} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='DrawerNavigation' component={DrawerNavigation} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          

          <stack.Screen name='PDFPreviewScreen' component={PDFPreviewScreen} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='ProductMaster' component={ProductMaster} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          
          <stack.Screen name='StudioJobAdd' component={StudioJobAdd} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='StudioJobList' component={StudioJobList} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          
          <stack.Screen name='StaffWorkAdd' component={StaffWorkAdd} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='StaffWorkList' component={StaffWorkList} options={{ headerShown: false, animation: 'slide_from_right' }}/>

          <stack.Screen name='StaffReport' component={StaffReport} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='JobReport' component={JobReport} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='MonthReport' component={MonthReport} options={{ headerShown: false, animation: 'slide_from_right' }}/>

          <stack.Screen name='StaffPayment' component={StaffPayment} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='DetailStaffPayment' component={DetailStaffPayment} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='AddSalary' component={AddSalary} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='ListSalary' component={ListSalary} options={{ headerShown: false, animation: 'slide_from_right' }}/>

          <stack.Screen name='ListJobPayment' component={ListJobPayment} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='DetailJobPayment' component={DetailJobPayment} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='ListPayment' component={ListPayment} options={{ headerShown: false, animation: 'slide_from_right' }}/>

          <stack.Screen name='FinancialYear' component={FinancialYear} options={{ headerShown: false, animation: 'slide_from_right' }}/>

          <stack.Screen name='StaffSalary' component={StaffSalary} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='StaffAdd' component={StaffAdd} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='StaffDetail' component={StaffDetail} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='StaffList' component={StaffList} options={{ headerShown: false, animation: 'slide_from_right' }}/>
    
          <stack.Screen name='AddExpense' component={AddExpense} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='ListExpense' component={ListExpense} options={{ headerShown: false, animation: 'slide_from_right' }}/>

          <stack.Screen name='PackageAdd' component={PackageAdd} options={{ headerShown: false, animation: 'slide_from_right' }}/>
          <stack.Screen name='Packagelist' component={Packagelist} options={{ headerShown: false, animation: 'slide_from_right' }}/>
        </stack.Navigator>
    </NavigationContainer>
  )
}

export default MainStack