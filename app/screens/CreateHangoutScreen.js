import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  ScrollView, 
  Alert,
  Animated,
  ActivityIndicator
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { createHangout } from '../services/hangouts/hangoutsSlice';
import { fetchConnections, searchConnections } from '../services/connections/connectionsSlice';
import { useTheme } from '../config/ThemeProvider';
import Button from '../components/Common/Button';

// Activity options for quick selection
const ACTIVITY_OPTIONS = [
  { id: 'coffee', label: 'Coffee', icon: '☕' },
  { id: 'food', label: 'Food', icon: '🍔' },
  { id: 'movie', label: 'Movie', icon: '🎬' },
  { id: 'walk', label: 'Walk', icon: '🚶' },
  { id: 'game', label: 'Game', icon: '🎮' },
  { id: 'drinks', label: 'Drinks', icon: '🍹' },
  { id: 'music', label: 'Music', icon: '🎵' },
  { id: 'sport', label: 'Sport', icon: '⚽' }
];

const CreateHangoutScreen = () => {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  
  const { firstDegree, secondDegree, isLoading: connectionsLoading } = useSelector(state => state.connections);
  const { isLoading: hangoutsLoading } = useSelector(state => state.hangouts);
  
  // Initial selected connection if passed from the graph view
  const initialSelectedConnection = route.params?.selectedConnection;
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [activity, setActivity] = useState('');
  const [customActivity, setCustomActivity] = useState('');
  const [selectedConnections, setSelectedConnections] = useState(
    initialSelectedConnection ? [initialSelectedConnection.id] : []
  );
  const [date, setDate] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showFirstDegree, setShowFirstDegree] = useState(true);
  const [showSecondDegree, setShowSecondDegree] = useState(true);
  const [requiredApprovals, setRequiredApprovals] = useState([]);
  const [step, setStep] = useState(1); // 1: Select people, 2: Activity & details
  
  // Animate the screen entry
  useEffect(() => {
    const animationConfig = {
      duration: 400,
      useNativeDriver: true
    };
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        ...animationConfig,
        toValue: 1,
      }),
      Animated.timing(slideAnim, {
        ...animationConfig,
        toValue: 0,
      })
    ]).start();
  }, [fadeAnim, slideAnim]);
  
  // Ensure we have connections data
  useEffect(() => {
    if (firstDegree.length === 0 && secondDegree.length === 0) {
      dispatch(fetchConnections());
    }
  }, [dispatch, firstDegree.length, secondDegree.length]);
  
  // Search connections
  useEffect(() => {
    if (searchQuery) {
      const allConnections = [...firstDegree, ...secondDegree];
      const results = allConnections.filter(conn => 
        conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conn.bio.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, firstDegree, secondDegree]);
  
  // Check for required approvals when selected connections change
  useEffect(() => {
    updateRequiredApprovals();
  }, [selectedConnections]);
  
  const handleSelectActivity = (activityId) => {
    setActivity(activityId);
    setCustomActivity('');
  };
  
  const toggleConnectionSelection = (connectionId) => {
    if (selectedConnections.includes(connectionId)) {
      setSelectedConnections(selectedConnections.filter(id => id !== connectionId));
    } else {
      setSelectedConnections([...selectedConnections, connectionId]);
    }
  };
  
  const updateRequiredApprovals = () => {
    // Get all second-degree connections that require approval
    const secondDegreeSelections = selectedConnections.filter(id => 
      secondDegree.some(conn => conn.id === id)
    );
    
    // Map out the mutual friends for each selected second-degree connection
    const approvals = secondDegreeSelections.map(id => {
      const connection = secondDegree.find(conn => conn.id === id);
      return {
        connectionId: id,
        connectionName: connection?.name || 'Unknown',
        mutualFriends: connection?.mutualFriends || [],
        // Add connection details for UI
        connection
      };
    });
    
    setRequiredApprovals(approvals);
  };
  
  const handleNextStep = () => {
    if (step === 1) {
      if (selectedConnections.length === 0) {
        Alert.alert('Missing Selection', 'Please select at least one person to invite');
        return;
      }
      setStep(2);
    } else {
      handleCreateHangout();
    }
  };
  
  const handleCreateHangout = async () => {
    if (!title.trim()) {
      Alert.alert('Missing Information', 'Please add a title for your hangout');
      return;
    }
    
    const finalActivity = activity === 'custom' ? customActivity : 
      ACTIVITY_OPTIONS.find(opt => opt.id === activity)?.label || '';
    
    try {
      // Format the hangout data
      const hangoutData = {
        title,
        description,
        activity: finalActivity,
        date: date.toISOString(),
        participants: selectedConnections,
        requiredApprovals: requiredApprovals.length > 0,
      };
      
      await dispatch(createHangout(hangoutData)).unwrap();
      
      Alert.alert(
        'Hangout Created!',
        requiredApprovals.length > 0 
          ? 'Your hangout has been created and invites sent. Some invites require approval from mutual friends.'
          : 'Your hangout has been created and invites sent!',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error) {
      Alert.alert('Error', error.toString());
    }
  };
  
  const renderConnectionItem = ({ item }) => {
    const isSelected = selectedConnections.includes(item.id);
    const isSecondDegree = item.degree === 2;
    
    return (
      <TouchableOpacity
        style={[
          styles.connectionItem,
          isSelected && { backgroundColor: colors.primary + '20' },
          { borderColor: colors.border }
        ]}
        onPress={() => toggleConnectionSelection(item.id)}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.connectionImage} />
        
        <View style={styles.connectionInfo}>
          <Text style={[styles.connectionName, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.connectionBio, { color: colors.text }]} numberOfLines={1}>
            {item.bio}
          </Text>
          
          {isSecondDegree && (
            <View style={styles.mutualContainer}>
              <Text style={[styles.mutualText, { color: colors.text }]}>
                {(item.mutualFriends || []).length} mutual friend{(item.mutualFriends || []).length !== 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.selectionContainer}>
          {isSelected ? (
            <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
          ) : (
            <View style={[styles.selectionCircle, { borderColor: colors.border }]} />
          )}
          
          {isSecondDegree && (
            <View style={[styles.degreeBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.degreeBadgeText}>2nd</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };
  
  const renderActivityOption = (activityOption) => {
    const isSelected = activity === activityOption.id;
    
    return (
      <TouchableOpacity
        key={activityOption.id}
        style={[
          styles.activityOption,
          isSelected && { backgroundColor: colors.primary + '20', borderColor: colors.primary },
          { borderColor: colors.border }
        ]}
        onPress={() => handleSelectActivity(activityOption.id)}
      >
        <Text style={styles.activityIcon}>{activityOption.icon}</Text>
        <Text style={[styles.activityLabel, { color: colors.text }]}>
          {activityOption.label}
        </Text>
      </TouchableOpacity>
    );
  };
  
  const renderApprovalCard = () => {
    if (requiredApprovals.length === 0) return null;
    
    return (
      <View style={[styles.approvalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.approvalHeader}>
          <Ionicons name="alert-circle-outline" size={22} color={colors.accent} />
          <Text style={[styles.approvalTitle, { color: colors.text }]}>
            Approval Required
          </Text>
        </View>
        
        <Text style={[styles.approvalText, { color: colors.text }]}>
          {requiredApprovals.length === 1
            ? `${requiredApprovals[0].connectionName} is a 2nd-degree connection and requires approval from a mutual friend.`
            : `${requiredApprovals.length} connections require approval from mutual friends.`
          }
        </Text>
        
        {requiredApprovals.map((approval) => (
          <View key={approval.connectionId} style={styles.approvalItem}>
            <Image source={{ uri: approval.connection.imageUrl }} style={styles.approvalImage} />
            <View style={styles.approvalInfo}>
              <Text style={[styles.approvalName, { color: colors.text }]}>
                {approval.connectionName}
              </Text>
              <Text style={[styles.approvalMutual, { color: colors.text }]}>
                via {approval.mutualFriends.map(id => {
                  const friend = firstDegree.find(f => f.id === id);
                  return friend ? friend.name.split(' ')[0] : 'Unknown';
                }).join(', ')}
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };
  
  const renderStepOne = () => (
    <>
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.text} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search connections..."
            placeholderTextColor={colors.border}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.text} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
      
      <View style={styles.filtersContainer}>
        <TouchableOpacity 
          style={[
            styles.filterButton, 
            showFirstDegree && { backgroundColor: colors.primary }, 
            { borderColor: colors.primary }
          ]}
          onPress={() => setShowFirstDegree(!showFirstDegree)}
        >
          <Text style={[
            styles.filterText, 
            { color: showFirstDegree ? 'white' : colors.primary }
          ]}>
            1st Degree
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.filterButton, 
            showSecondDegree && { backgroundColor: colors.accent },
            { borderColor: colors.accent }
          ]}
          onPress={() => setShowSecondDegree(!showSecondDegree)}
        >
          <Text style={[
            styles.filterText, 
            { color: showSecondDegree ? 'white' : colors.accent }
          ]}>
            2nd Degree
          </Text>
        </TouchableOpacity>
      </View>
      
      {connectionsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Loading your connections...
          </Text>
        </View>
      ) : (
        <>
          {searchQuery ? (
            <FlatList
              data={searchResults}
              renderItem={renderConnectionItem}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.connectionList}
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: colors.text }]}>
                  No connections found matching "{searchQuery}"
                </Text>
              }
            />
          ) : (
            <>
              {showFirstDegree && firstDegree.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    1st Degree Connections
                  </Text>
                  <FlatList
                    data={firstDegree}
                    renderItem={renderConnectionItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.connectionList}
                    scrollEnabled={false}
                  />
                </>
              )}
              
              {showSecondDegree && secondDegree.length > 0 && (
                <>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    2nd Degree Connections
                  </Text>
                  <FlatList
                    data={secondDegree}
                    renderItem={renderConnectionItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.connectionList}
                    scrollEnabled={false}
                  />
                </>
              )}
            </>
          )}
          
          {renderApprovalCard()}
        </>
      )}
    </>
  );
  
  const renderStepTwo = () => (
    <>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        What do you want to do?
      </Text>
      
      <View style={styles.activityGrid}>
        {ACTIVITY_OPTIONS.map(renderActivityOption)}
        
        <TouchableOpacity
          style={[
            styles.activityOption,
            activity === 'custom' && { backgroundColor: colors.primary + '20', borderColor: colors.primary },
            { borderColor: colors.border }
          ]}
          onPress={() => setActivity('custom')}
        >
          <Text style={styles.activityIcon}>🔠</Text>
          <Text style={[styles.activityLabel, { color: colors.text }]}>Custom</Text>
        </TouchableOpacity>
      </View>
      
      {activity === 'custom' && (
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="Enter custom activity..."
          placeholderTextColor={colors.border}
          value={customActivity}
          onChangeText={setCustomActivity}
        />
      )}
      
      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 20 }]}>
        Hangout Details
      </Text>
      
      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
        placeholder="Title (e.g. Weekend Coffee Catch-up)"
        placeholderTextColor={colors.border}
        value={title}
        onChangeText={setTitle}
      />
      
      <TextInput
        style={[
          styles.input, 
          styles.textArea,
          { backgroundColor: colors.card, color: colors.text }
        ]}
        placeholder="Description (optional)"
        placeholderTextColor={colors.border}
        multiline
        numberOfLines={4}
        value={description}
        onChangeText={setDescription}
      />
      
      <View style={styles.selectedSummary}>
        <Text style={[styles.summaryTitle, { color: colors.text }]}>
          Selected Friends ({selectedConnections.length})
        </Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectedScroll}>
          {selectedConnections.map(id => {
            const connection = [...firstDegree, ...secondDegree].find(conn => conn.id === id);
            if (!connection) return null;
            
            return (
              <View key={id} style={styles.selectedItem}>
                <Image source={{ uri: connection.imageUrl }} style={styles.selectedImage} />
                <Text style={[styles.selectedName, { color: colors.text }]} numberOfLines={1}>
                  {connection.name.split(' ')[0]}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </>
  );
  
  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          backgroundColor: colors.background,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (step === 2) {
              setStep(1);
            } else {
              navigation.goBack();
            }
          }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {step === 1 ? 'Select People' : 'Create Hangout'}
        </Text>
      </View>
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {step === 1 ? renderStepOne() : renderStepTwo()}
      </ScrollView>
      
      <View style={styles.footer}>
        <View style={styles.stepIndicator}>
          <View 
            style={[
              styles.stepDot, 
              { backgroundColor: step >= 1 ? colors.primary : colors.border }
            ]} 
          />
          <View 
            style={[
              styles.stepLine, 
              { backgroundColor: step >= 2 ? colors.primary : colors.border }
            ]} 
          />
          <View 
            style={[
              styles.stepDot, 
              { backgroundColor: step >= 2 ? colors.primary : colors.border }
            ]} 
          />
        </View>
        
        <Button
          title={step === 1 ? 'Next: Hangout Details' : 'Create Hangout'}
          onPress={handleNextStep}
          isLoading={hangoutsLoading}
          disabled={hangoutsLoading || (step === 1 && selectedConnections.length === 0)}
          style={styles.button}
        />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
  },
  filtersContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  connectionList: {
    paddingBottom: 16,
  },
  connectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  connectionImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  connectionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  connectionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  connectionBio: {
    fontSize: 12,
    marginTop: 4,
  },
  mutualContainer: {
    marginTop: 4,
  },
  mutualText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  selectionContainer: {
    alignItems: 'center',
    marginLeft: 8,
  },
  selectionCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  degreeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    marginTop: 4,
  },
  degreeBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  approvalCard: {
    borderRadius: 8,
    padding: 16,
    marginVertical: 16,
    borderWidth: 1,
  },
  approvalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  approvalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  approvalText: {
    fontSize: 14,
    marginBottom: 12,
  },
  approvalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  approvalImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  approvalInfo: {
    marginLeft: 8,
  },
  approvalName: {
    fontSize: 14,
    fontWeight: '600',
  },
  approvalMutual: {
    fontSize: 12,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  activityOption: {
    width: '31%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    margin: '1%',
    borderWidth: 1,
  },
  activityIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  activityLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  input: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  selectedSummary: {
    marginTop: 20,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  selectedScroll: {
    flexGrow: 0,
  },
  selectedItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 60,
  },
  selectedImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 4,
  },
  selectedName: {
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stepLine: {
    height: 2,
    width: 40,
    marginHorizontal: 4,
  },
  button: {
    width: '100%',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
  },
  emptyText: {
    textAlign: 'center',
    padding: 24,
  },
});

export default CreateHangoutScreen;
