import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Fonts } from './Constants';

const DeleteConfirmModal = ({ visible, onCancel, onConfirm, title, message }) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <TouchableOpacity activeOpacity={1} onPress={onCancel} style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteButton} onPress={onConfirm}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default DeleteConfirmModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modal: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 25,
    paddingHorizontal: 20,
    // alignItems: 'center'
  },
  title: {
    fontSize: 17,
    fontFamily: Fonts.Bold,
    color: 'black',
    marginBottom: 10
  },
  message: {
    fontSize: 15,
    color: '#333',
    // textAlign: 'center',
    marginBottom: 25,
    fontFamily:Fonts.Regular
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%'
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 6,
    alignItems: 'center'
  },
  cancelText: {
    fontSize: 14,
    color: '#333',
    fontFamily:Fonts.Semibold
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center'
  },
  deleteText: {
    fontSize: 14,
    color: '#fff',
    fontFamily:Fonts.Semibold
  }
});
