import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchConnections, selectFriendsForOnboarding } from '../services/connections/connectionsSlice';
import { completeOnboarding } from '../services/user/userSlice';
import { useTheme } from '../config/ThemeProvider';

const OnboardingScreen = () => {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const { firstDegree, secondDegree, isLoading } = useSelector(state => state.connections);
  
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [step, setStep] = useState(1); // 1: Intro, 2: Select Friends
  
  useEffect(() => {
    // Fetch all potential connections for onboarding
    dispatch(fetchConnections());
  }, [dispatch]);
  
  const toggleFriendSelection = (friendId) => {
    if (selectedFriends.includes(friendId)) {
      setSelectedFriends(selectedFriends.filter(id => id !== friendId));
    } else {
      // Limit to 8 friends
      if (selectedFriends.length < 8) {
        setSelectedFriends([...selectedFriends, friendId]);
      } else {
        Alert.alert('Selection Limit', 'You can select up to 8 close friends for now. You can add more later.');
      }
    }
  };
  
  const handleSubmit = async () => {
    if (selectedFriends.length === 0) {
      Alert.alert('No Friends Selected', 'Please select at least one friend to continue.');
      return;
    }
    
    try {
      await dispatch(selectFriendsForOnboarding(selectedFriends)).unwrap();
      await dispatch(completeOnboarding()).unwrap();
      // Navigation will be handled by AppNavigator
    } catch (error) {
      Alert.alert('Error', error || 'Failed to complete onboarding. Please try again.');
    }
  };
  
  const renderIntroStep = () => (
    <View style={styles.introContainer}>
      <Text style={[styles.title, { color: colors.text }]}>Welcome to HangSync!</Text>
      <Text style={[styles.description, { color: colors.text }]}>
        Let's get you started by selecting your closest friends to hang out with.
      </Text>
      <Text style={[styles.description, { color: colors.text }]}>
        You can select up to 8 people that you frequently hang out with.
      </Text>
      <TouchableOpacity 
        style={[styles.button, { backgroundColor: colors.primary }]}
        onPress={() => setStep(2)}
      >
        <Text style={styles.buttonText}>Let's Go</Text>
      </TouchableOpacity>
    </View>
  );
  
  const renderFriendItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.friendItem,
        { backgroundColor: colors.card },
        selectedFriends.includes(item.id) && { borderColor: colors.primary, borderWidth: 2 }
      ]}
      onPress={() => toggleFriendSelection(item.id)}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.friendImage} />
      <Text style={[styles.friendName, { color: colors.text }]}>{item.name}</Text>
      <Text style={[styles.friendBio, { color: colors.text }]}>{item.bio}</Text>
      
      {selectedFriends.includes(item.id) && (
        <View style={[styles.selectedBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.selectedBadgeText}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
  
  const renderSelectFriendsStep = () => (
    <View style={styles.friendsContainer}>
      <Text style={[styles.title, { color: colors.text }]}>Select Your Close Friends</Text>
      <Text style={[styles.subtitle, { color: colors.text }]}>
        Select up to 8 people ({selectedFriends.length}/8 selected)
      </Text>
      
      <FlatList
        data={[...firstDegree, ...secondDegree]}
        renderItem={renderFriendItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.friendsList}
      />
      
      <TouchableOpacity 
        style={[styles.button, { backgroundColor: colors.primary }]}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Processing...' : 'Continue'}
        </Text>
      </TouchableOpacity>
    </View>
  );
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {step === 1 ? renderIntroStep() : renderSelectFriendsStep()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  introContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  friendsContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    width: '100%',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  friendsList: {
    paddingBottom: 20,
  },
  friendItem: {
    flex: 1,
    margin: 8,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    maxWidth: '45%',
  },
  friendImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  friendBio: {
    fontSize: 12,
    textAlign: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadgeText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default OnboardingScreen;
