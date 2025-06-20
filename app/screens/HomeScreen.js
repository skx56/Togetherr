import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { fetchHangouts, respondToHangoutInvite } from '../services/hangouts/hangoutsSlice';
import { useTheme } from '../config/ThemeProvider';

const HomeScreen = () => {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { upcoming, invites, isLoading } = useSelector(state => state.hangouts);
  const { firstDegree } = useSelector(state => state.connections);
  
  useEffect(() => {
    dispatch(fetchHangouts());
  }, [dispatch]);
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const getParticipantNames = (participantIds) => {
    // First filter to only include first-degree connections we know about
    const knownParticipants = participantIds.filter(id => 
      id !== 'currentUser' && 
      firstDegree.some(conn => conn.id === id)
    );
    
    // Map to names
    const names = knownParticipants.map(id => {
      const connection = firstDegree.find(conn => conn.id === id);
      return connection ? connection.name : 'Unknown';
    });
    
    if (names.length === 0) return 'No participants yet';
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} and ${names[1]}`;
    
    return `${names[0]}, ${names[1]} and ${names.length - 2} more`;
  };
  
  const handleHangoutResponse = async (hangoutId, response) => {
    try {
      await dispatch(respondToHangoutInvite({ hangoutId, response })).unwrap();
    } catch (error) {
      console.error('Failed to respond to invite:', error);
    }
  };
  
  const renderUpcomingItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.hangoutCard, { backgroundColor: colors.card }]}
      onPress={() => navigation.navigate('CreateHangout', { hangoutId: item.id })}
    >
      <View style={styles.hangoutHeader}>
        <Text style={[styles.hangoutTitle, { color: colors.text }]}>{item.title}</Text>
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={styles.badgeText}>{item.activity}</Text>
        </View>
      </View>
      
      <Text style={[styles.hangoutDate, { color: colors.text }]}>
        {formatDate(item.date)}
      </Text>
      
      <Text style={[styles.hangoutParticipants, { color: colors.text }]}>
        With: {getParticipantNames(item.participants)}
      </Text>
      
      {item.description && (
        <Text style={[styles.hangoutDescription, { color: colors.text }]} numberOfLines={2}>
          {item.description}
        </Text>
      )}
    </TouchableOpacity>
  );
  
  const renderInviteItem = ({ item }) => {
    const host = firstDegree.find(conn => conn.id === item.createdBy);
    
    return (
      <View style={[styles.inviteCard, { backgroundColor: colors.card }]}>
        <View style={styles.inviteHeader}>
          <Image 
            source={{ uri: host?.imageUrl || 'https://via.placeholder.com/50' }} 
            style={styles.hostImage} 
          />
          <View style={styles.inviteInfo}>
            <Text style={[styles.inviteTitle, { color: colors.text }]}>{item.title}</Text>
            <Text style={[styles.inviteHost, { color: colors.text }]}>
              From: {host?.name || 'A friend'}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.inviteActivity, { color: colors.primary }]}>
          Activity: {item.activity}
        </Text>
        
        <Text style={[styles.inviteDate, { color: colors.text }]}>
          When: {formatDate(item.date)}
        </Text>
        
        {item.description && (
          <Text style={[styles.inviteDescription, { color: colors.text }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        
        <View style={styles.inviteActions}>
          <TouchableOpacity 
            style={[styles.inviteButton, styles.acceptButton, { backgroundColor: colors.primary }]}
            onPress={() => handleHangoutResponse(item.id, 'accept')}
          >
            <Text style={styles.inviteButtonText}>Accept</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.inviteButton, styles.declineButton, { backgroundColor: colors.error }]}
            onPress={() => handleHangoutResponse(item.id, 'decline')}
          >
            <Text style={styles.inviteButtonText}>Decline</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Your Hangouts</Text>
      
      {invites.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Invites ({invites.length})
          </Text>
          
          <FlatList
            data={invites}
            renderItem={renderInviteItem}
            keyExtractor={item => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.invitesList}
          />
        </View>
      )}
      
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Upcoming Hangouts
          </Text>
          
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('CreateHangout')}
          >
            <Text style={styles.createButtonText}>+ New</Text>
          </TouchableOpacity>
        </View>
        
        {upcoming.length > 0 ? (
          <FlatList
            data={upcoming}
            renderItem={renderUpcomingItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.hangoutsList}
          />
        ) : (
          <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
            <Text style={[styles.emptyStateText, { color: colors.text }]}>
              No upcoming hangouts yet. Create one to get started!
            </Text>
            
            <TouchableOpacity
              style={[styles.emptyStateButton, { backgroundColor: colors.primary }]}
              onPress={() => navigation.navigate('CreateHangout')}
            >
              <Text style={styles.emptyStateButtonText}>Create Hangout</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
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
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  createButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  createButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  hangoutsList: {
    paddingBottom: 16,
  },
  hangoutCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  hangoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  hangoutTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  hangoutDate: {
    fontSize: 14,
    marginBottom: 8,
  },
  hangoutParticipants: {
    fontSize: 14,
    marginBottom: 8,
  },
  hangoutDescription: {
    fontSize: 14,
  },
  invitesList: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  inviteCard: {
    width: 300,
    padding: 16,
    borderRadius: 12,
    marginRight: 16,
  },
  inviteHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  hostImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  inviteInfo: {
    flex: 1,
  },
  inviteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  inviteHost: {
    fontSize: 14,
  },
  inviteActivity: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  inviteDate: {
    fontSize: 14,
    marginBottom: 8,
  },
  inviteDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  inviteActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inviteButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  acceptButton: {
    marginRight: 8,
  },
  declineButton: {
    marginLeft: 8,
  },
  inviteButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  emptyState: {
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyStateButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default HomeScreen;
