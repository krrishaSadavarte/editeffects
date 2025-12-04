import React from 'react';
import { View, Dimensions, TouchableOpacity, Linking, StyleSheet, Image } from 'react-native';
import Pdf from 'react-native-pdf';
import Header from '../Commoncomponent/Header';
import Icon from 'react-native-vector-icons/FontAwesome'
import Share from 'react-native-share';
import RNFS from 'react-native-fs';

const PDFPreviewScreen = ({ route }) => {
    const {pdfPath,studioName} =  route.params ||''

  const openWhatsApp = async (pdfPath) => {
    try {
      if (!pdfPath || typeof pdfPath !== 'string') {
        console.log('Invalid or missing PDF path:', pdfPath);
        return;
      }

      const cleanedPath = pdfPath.replace(/^file:\/\//, ''); // Safe now

      // Move to public Downloads folder
      const downloadPath = `${RNFS.DownloadDirectoryPath}/${studioName}.pdf`; 

      const exists = await RNFS.exists(downloadPath);
      if (!exists) {
        await RNFS.copyFile(cleanedPath, downloadPath);
      }

      const shareOptions = {
        title: 'Share PDF',
        url: `file://${downloadPath}`,
        type: 'application/pdf',
        social: Share.Social.WHATSAPP,
        failOnCancel: false,
      };

      console.log('Share Options:', shareOptions);
      await Share.shareSingle(shareOptions);
      console.log('done');
    } catch (err) {
      console.log('Error sharing PDF:', err);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <Header headername="PDF Preview" />
      <Pdf
        source={{ uri: `file://${pdfPath}` }}
        style={{ flex: 1, width: Dimensions.get('window').width }}
        onError={error => console.log('PDF error:', error)}
      />

      {/* Sticky WhatsApp icon */}
      <TouchableOpacity style={{position: 'absolute',
    top: 15, // distance from bottom
    right: 20,  // distance from right
    zIndex: 100, }} 
     onPress={() => {
    console.log('WhatsApp button pressed');
    openWhatsApp(pdfPath);
  }}>
        <Icon 
          name={'whatsapp'} // your WhatsApp icon
          size={25}
          color={'green'}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  whatsappIcon: {
    position: 'absolute',
    bottom: 30, // distance from bottom
    right: 20,  // distance from right
    zIndex: 100, // ensure it's on top
  },
});

export default PDFPreviewScreen;
