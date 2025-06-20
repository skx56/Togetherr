import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Modal, Dimensions } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Button from '../Common/Button';
import { useTheme } from '../../config/ThemeProvider';

const { height } = Dimensions.get('window');

/**
 * ConnectionModal component - Displays detailed information about a connection
 * 
 * @param {Object} props
 * @param {boolean} props.visible - Whether the modal is visible
 * @param {Function} props.onClose - Callback when modal is closed
 * @param {Object} props.connection - Connection data to display
 * @param {Array} props.mutualFriends - Array of mutual friends
 * @param {Function} props.onCreateHangout - Callback when create hangout button is pressed
 */
const ConnectionModal = ({
  visible,
  onClose,
  connection,
  mutualFriends,
  onCreateHangout
}) => {
  const { colors } = useTheme();
  
  if (!connection) return null;
  
  const isSecondDegree = connection.degree === 2;
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Connection Details</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.connectionProfile}>
            <Image 
              source={{ uri: connection.imageUrl }} 
              style={styles.connectionImage} 
            />
            <Text style={[styles.connectionName, { color: colors.text }]}>{connection.name}</Text>
            <Text style={[styles.connectionBio, { color: colors.text }]}>{connection.bio}</Text>
            <View style={[
              styles.degreeBadge, 
              { backgroundColor: isSecondDegree ? colors.accent : colors.secondary }
            ]}>
              <Text style={styles.degreeBadgeText}>
                {isSecondDegree ? '2nd' : '1st'} Degree Connection
              </Text>
            </View>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          
          {isSecondDegree && mutualFriends && mutualFriends.length > 0 && (
            <>
              <Text style={[styles.mutualTitle, { color: colors.text }]}>
                Mutual Connections ({mutualFriends.length})
              </Text>
              
              <View style={styles.mutualList}>
                {mutualFriends.map(friend => (
                  <View key={friend.id} style={styles.mutualItem}>
                    <Image source={{ uri: friend.imageUrl }} style={styles.mutualImage} />
                    <Text style={[styles.mutualName, { color: colors.text }]}>{friend.name}</Text>
                  </View>
                ))}
              </View>
              
              <Text style={[styles.approvalText, { color: colors.text }]}>
                To connect with {connection.name}, you'll need approval from a mutual friend.
              </Text>
            </>
          )}
          
          <View style={styles.modalActions}>
            <Button 
              title="Create Hangout" 
              onPress={() => {
                onClose();
                onCreateHangout();
              }} 
              variant="primary"
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button 
              title="Close" 
              onPress={onClose} 
              variant="outline"
              style={{ flex: 1, marginLeft: 8 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '90%',
    maxHeight: height * 0.8,
    borderRadius: 12,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  connectionProfile: {
    alignItems: 'center',
    marginBottom: 16,
  },
  connectionImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  connectionName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  connectionBio: {
    textAlign: 'center',
    marginBottom: 12,
  },
  degreeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  degreeBadgeText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  mutualTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  mutualList: {
    marginBottom: 16,
  },
  mutualItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  mutualImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  mutualName: {
    fontSize: 14,
    fontWeight: '500',
  },
  approvalText: {
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
  },
});

export default ConnectionModal;
