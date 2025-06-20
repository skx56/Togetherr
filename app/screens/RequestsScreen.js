import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { approveConnection } from '../services/connections/connectionsSlice';
import { approveHangoutParticipant } from '../services/hangouts/hangoutsSlice';
import { useTheme } from '../config/ThemeProvider';

const RequestsScreen = () => {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const { pendingRequests } = useSelector(state => state.connections);
  const { pending: pendingHangouts } = useSelector(state => state.hangouts);
  const { firstDegree, secondDegree } = useSelector(state => state.connections);
  
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [hangoutApprovals, setHangoutApprovals] = useState([]);
  
  useEffect(() => {
    // Process connection requests
    setConnectionRequests(pendingRequests.map(req => {
      const connection = secondDegree.find(conn => conn.id === req.userId);
      return {
        id: req.id,
        userId: req.userId,
        name: connection?.name || 'Unknown',
        imageUrl: connection?.imageUrl || 'https://via.placeholder.com/50',
        status: req.status,
        timestamp: req.createdAt
      };
    }));
    
    // Process hangout approvals for 2nd degree connections
    const approvals = [];
    
    pendingHangouts.forEach(hangout => {
      if (hangout.pendingApprovals && hangout.pendingApprovals.length > 0) {
        hangout.pendingApprovals.forEach(participantId => {
          const participant = secondDegree.find(conn => conn.id === participantId);
          
          if (participant) {
            // Find mutual friends to show who's connected
            const mutualFriends = participant.mutualFriends
              .map(friendId => firstDegree.find(conn => conn.id === friendId))
              .filter(friend => friend);
              
            approvals.push({
              id: `${hangout.id}-${participantId}`,
              hangoutId: hangout.id,
              participantId,
              hangoutTitle: hangout.title,
              participantName: participant.name,
              participantImage: participant.imageUrl,
              mutualFriends
            });
          }
        });
      }
    });
    
    setHangoutApprovals(approvals);
  }, [pendingRequests, pendingHangouts, firstDegree, secondDegree]);
  
  const handleApproveConnection = async (requestId, userId) => {
    try {
      await dispatch(approveConnection({ requestId, secondDegreeUserId: userId })).unwrap();
      Alert.alert('Success', 'Connection request approved!');
    } catch (error) {
      Alert.alert('Error', error || 'Failed to approve connection request.');
    }
  };
  
  const handleDeclineConnection = (requestId) => {
    // In a real app, we would call an API to decline the request
    Alert.alert('Request Declined', 'Connection request has been declined.');
    
    // Remove from local state for demo
    setConnectionRequests(connectionRequests.filter(req => req.id !== requestId));
  };
  
  const handleApproveHangoutParticipant = async (hangoutId, participantId) => {
    try {
      await dispatch(approveHangoutParticipant({ hangoutId, participantId })).unwrap();
      Alert.alert('Success', 'Hangout participant approved!');
    } catch (error) {
      Alert.alert('Error', error || 'Failed to approve hangout participant.');
    }
  };
  
  const handleDeclineHangoutParticipant = (approvalId) => {
    // In a real app, we would call an API to decline the request
    Alert.alert('Request Declined', 'Hangout participation request has been declined.');
    
    // Remove from local state for demo
    setHangoutApprovals(hangoutApprovals.filter(approval => approval.id !== approvalId));
  };
  
  const renderConnectionRequestItem = ({ item }) => (
    <View style={[styles.requestCard, { backgroundColor: colors.card }]}>
      <View style={styles.requestHeader}>
        <Image source={{ uri: item.imageUrl }} style={styles.requestImage} />
        <View style={styles.requestInfo}>
          <Text style={[styles.requestName, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.requestType, { color: colors.primary }]}>Connection Request</Text>
        </View>
      </View>
      
      <View style={styles.requestActions}>
        <TouchableOpacity 
          style={[styles.requestButton, styles.approveButton, { backgroundColor: colors.primary }]}
          onPress={() => handleApproveConnection(item.id, item.userId)}
        >
          <Text style={styles.requestButtonText}>Approve</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.requestButton, styles.declineButton, { backgroundColor: colors.error }]}
          onPress={() => handleDeclineConnection(item.id)}
        >
          <Text style={styles.requestButtonText}>Decline</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  const renderHangoutApprovalItem = ({ item }) => (
    <View style={[styles.requestCard, { backgroundColor: colors.card }]}>
      <View style={styles.requestHeader}>
        <Image source={{ uri: item.participantImage }} style={styles.requestImage} />
        <View style={styles.requestInfo}>
          <Text style={[styles.requestName, { color: colors.text }]}>{item.participantName}</Text>
          <Text style={[styles.requestType, { color: colors.secondary }]}>
            Wants to join "{item.hangoutTitle}"
          </Text>
        </View>
      </View>
      
      {item.mutualFriends.length > 0 && (
        <View style={styles.mutualFriendsContainer}>
          <Text style={[styles.mutualFriendsLabel, { color: colors.text }]}>
            Connected through:
          </Text>
          <View style={styles.mutualFriendsList}>
            {item.mutualFriends.map(friend => (
              <View key={friend.id} style={styles.mutualFriend}>
                <Image source={{ uri: friend.imageUrl }} style={styles.mutualFriendImage} />
                <Text style={[styles.mutualFriendName, { color: colors.text }]}>{friend.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      
      <View style={styles.requestActions}>
        <TouchableOpacity 
          style={[styles.requestButton, styles.approveButton, { backgroundColor: colors.primary }]}
          onPress={() => handleApproveHangoutParticipant(item.hangoutId, item.participantId)}
        >
          <Text style={styles.requestButtonText}>Approve</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.requestButton, styles.declineButton, { backgroundColor: colors.error }]}
          onPress={() => handleDeclineHangoutParticipant(item.id)}
        >
          <Text style={styles.requestButtonText}>Decline</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Approval Requests</Text>
      
      {connectionRequests.length === 0 && hangoutApprovals.length === 0 ? (
        <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
          <Text style={[styles.emptyStateText, { color: colors.text }]}>
            No pending requests to approve
          </Text>
        </View>
      ) : (
        <FlatList
          data={[...connectionRequests, ...hangoutApprovals]}
          renderItem={({ item }) => 
            'userId' in item ? 
            renderConnectionRequestItem({ item }) : 
            renderHangoutApprovalItem({ item })
          }
          keyExtractor={item => item.id}
          contentContainerStyle={styles.requestsList}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  requestsList: {
    paddingBottom: 16,
  },
  requestCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  requestHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  requestImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  requestInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  requestName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  requestType: {
    fontSize: 14,
  },
  mutualFriendsContainer: {
    marginBottom: 12,
  },
  mutualFriendsLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  mutualFriendsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  mutualFriend: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 8,
  },
  mutualFriendImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 4,
  },
  mutualFriendName: {
    fontSize: 12,
  },
  requestActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  requestButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButton: {
    marginRight: 8,
  },
  declineButton: {
    marginLeft: 8,
  },
  requestButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  emptyState: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginVertical: 20,
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default RequestsScreen;
