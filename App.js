import { View, Text } from 'react-native'
import React from 'react'
import MainStack from './Screens/Navigations/MainStack'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { persistor, store } from './src/store/store'

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
         <MainStack/>
      </PersistGate>
    </Provider>
  )
}

export default App