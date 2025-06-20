import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions, Animated } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { fetchConnections } from '../services/connections/connectionsSlice';
import { useTheme } from '../config/ThemeProvider';
import { ConnectionGraph, ConnectionModal, ConnectionSearchBar } from '../components/ConnectionGraph';

const { width, height } = Dimensions.get('window');

const ConnectionsScreen = () => {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { firstDegree, secondDegree, graphData, isLoading, error } = useSelector(state => state.connections);
  
  const [selectedNode, setSelectedNode] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConnections, setFilteredConnections] = useState([]);
  const [searching, setSearching] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  
  // Setup force simulation with D3 (simplified for React Native)
  const simulation = useRef(null);
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [graphReady, setGraphReady] = useState(false);
  
  useEffect(() => {
    dispatch(fetchConnections());
    
    // Animate in the screen
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true
      })
    ]).start();
  }, [dispatch, fadeAnim, scaleAnim]);
  
  useEffect(() => {
    if (graphData && graphData.nodes && graphData.links) {
      // Initialize positions
      const initializedNodes = graphData.nodes.map(node => {
        // Find the actual connection object to get more data
        let connectionData = null;
        if (node.id === 'currentUser') {
          connectionData = { strength: 1 }; // Maximum strength for self
        } else {
          const firstDegreeConn = firstDegree.find(conn => conn.id === node.id);
          const secondDegreeConn = secondDegree.find(conn => conn.id === node.id);
          connectionData = firstDegreeConn || secondDegreeConn || { strength: 0.5 };
        }
        
        return {
          ...node,
          x: Math.random() * width * 0.8 + width * 0.1,
          y: Math.random() * height * 0.5 + height * 0.2,
          radius: node.id === 'currentUser' ? 22 : node.degree === 1 ? 18 : 15,
          strength: connectionData.strength || 0.5, // Default strength if not specified
        };
      });
      
      setNodes(initializedNodes);
      setLinks(graphData.links.map(link => ({
        ...link,
        strength: link.source === 'currentUser' || link.target === 'currentUser' ? 0.8 : 0.5
      })));
      
      // Run advanced force layout
      simulateForces(initializedNodes, graphData.links);
    }
  }, [graphData, firstDegree, secondDegree]);
  
  // Search functionality
  useEffect(() => {
    if (searchQuery) {
      setSearching(true);
      const allConnections = [...firstDegree, ...secondDegree];
      const filtered = allConnections.filter(conn => 
        conn.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredConnections(filtered);
      setSearching(false);
    } else {
      setFilteredConnections([]);
    }
  }, [searchQuery, firstDegree, secondDegree]);
  
  // Enhanced force simulation function
  const simulateForces = useCallback((initialNodes, links) => {
    // This is an improved version of force layout
    let currentNodes = [...initialNodes];
    
    // Run iterations of force simulation
    for (let i = 0; i < 100; i++) {
      // Apply repulsive forces between nodes
      for (let a = 0; a < currentNodes.length; a++) {
        for (let b = a + 1; b < currentNodes.length; b++) {
          const nodeA = currentNodes[a];
          const nodeB = currentNodes[b];
          
          const dx = nodeB.x - nodeA.x;
          const dy = nodeB.y - nodeA.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance > 0) {
            // Repulsive force - inversely proportional to distance squared
            const repulsiveForce = 1000 / (distance * distance);
            const forceX = dx / distance * repulsiveForce;
            const forceY = dy / distance * repulsiveForce;
            
            nodeA.x -= forceX;
            nodeA.y -= forceY;
            nodeB.x += forceX;
            nodeB.y += forceY;
          }
        }
      }
      
      // Apply attractive forces along links - strength based on connection degree
      links.forEach(link => {
        const sourceNode = currentNodes.find(n => n.id === link.source);
        const targetNode = currentNodes.find(n => n.id === link.target);
        
        if (sourceNode && targetNode) {
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance > 0) {
            // Link strength varies based on connection type
            const linkStrength = link.source === 'currentUser' || link.target === 'currentUser' ? 0.15 : 0.08;
            
            // Ideal distance based on node degree (first degree connections closer)
            const idealDistance = (sourceNode.id === 'currentUser' || targetNode.id === 'currentUser') ? 100 : 150;
            
            // Attractive/repulsive force depending on current distance vs ideal distance
            const force = linkStrength * (distance - idealDistance);
            
            const forceX = dx / distance * force;
            const forceY = dy / distance * force;
            
            sourceNode.x += forceX;
            sourceNode.y += forceY;
            targetNode.x -= forceX;
            targetNode.y -= forceY;
          }
        }
      });
      
      // Center force toward the middle of the screen
      currentNodes.forEach(node => {
        const dx = width / 2 - node.x;
        const dy = height / 2 - node.y;
        
        // Stronger centering force for the current user
        const centeringFactor = node.id === 'currentUser' ? 0.1 : 0.02;
        
        node.x += dx * centeringFactor;
        node.y += dy * centeringFactor;
        
        // Constrain to screen bounds with some padding
        const padding = node.radius + 10;
        node.x = Math.max(padding, Math.min(width - padding, node.x));
        node.y = Math.max(padding, Math.min(height - padding, node.y));
      });
    }
    
    setNodes(currentNodes);
    setGraphReady(true);
  }, []);
  
  const handleNodePress = (node) => {
    setSelectedNode(node);
    
    // If it's a second-degree connection, show connection details
    if (node.id !== 'currentUser') {
      const isSecondDegree = secondDegree.some(conn => conn.id === node.id);
      
      if (isSecondDegree) {
        setModalVisible(true);
      }
    }
  };
  
  const handleCreateHangout = () => {
    if (!selectedNode) {
      Alert.alert('No Selection', 'Please select at least one connection first.');
      return;
    }
    
    navigation.navigate('CreateHangout', { selectedConnection: selectedNode });
  };
  
  const getMutualFriends = (connectionId) => {
    const connection = secondDegree.find(conn => conn.id === connectionId);
    if (!connection || !connection.mutualFriends) return [];
    
    return connection.mutualFriends.map(friendId => {
      return firstDegree.find(conn => conn.id === friendId);
    }).filter(Boolean);
  };
  
  const getConnectionDetails = () => {
    if (!selectedNode || selectedNode.id === 'currentUser') return null;
    
    const isFirstDegree = firstDegree.some(conn => conn.id === selectedNode.id);
    const connection = isFirstDegree 
      ? firstDegree.find(conn => conn.id === selectedNode.id)
      : secondDegree.find(conn => conn.id === selectedNode.id);
      
    return connection;
  };
  
  return (
    <Animated.View 
      style={[
        styles.container, 
        { 
          backgroundColor: colors.background,
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }]
        }
      ]}
    >
      <Text style={[styles.title, { color: colors.text }]}>Your Social Circle</Text>
      
      <ConnectionSearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        results={filteredConnections}
        searching={searching}
        onResultPress={(connection) => {
          const node = nodes.find(n => n.id === connection.id);
          if (node) {
            setSelectedNode(node);
            setSearchQuery('');
          }
        }}
      />
      
      <View style={styles.graphContainer}>
        <ConnectionGraph
          nodes={nodes}
          links={links}
          onNodePress={handleNodePress}
          selectedNode={selectedNode}
          firstDegree={firstDegree}
          secondDegree={secondDegree}
          isLoading={isLoading}
        />
      </View>
      
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.legendText, { color: colors.text }]}>You</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.secondary }]} />
          <Text style={[styles.legendText, { color: colors.text }]}>1st Degree</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.legendText, { color: colors.text }]}>2nd Degree</Text>
        </View>
      </View>
      
      <View style={[styles.infoContainer, { backgroundColor: colors.card }]}>
        {selectedNode ? (
          <>
            <Text style={[styles.infoTitle, { color: colors.text }]}>
              {selectedNode.name}
            </Text>
            <Text style={[styles.infoText, { color: colors.text }]}>
              {selectedNode.id === 'currentUser' 
                ? 'That\'s you!' 
                : selectedNode.degree === 1 
                  ? '1st-degree connection' 
                  : '2nd-degree connection with ' + getMutualFriends(selectedNode.id).length + ' mutual friend(s)'}
            </Text>
            
            {selectedNode.id !== 'currentUser' && (
              <TouchableOpacity 
                style={[styles.button, { backgroundColor: colors.primary }]}
                onPress={handleCreateHangout}
              >
                <Text style={styles.buttonText}>Create Hangout</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <Text style={[styles.infoText, { color: colors.text }]}>
            Tap on a connection to see more info and create a hangout
          </Text>
        )}
      </View>
      
      <ConnectionModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        connection={getConnectionDetails()}
        mutualFriends={selectedNode ? getMutualFriends(selectedNode.id) : []}
        onCreateHangout={handleCreateHangout}
      />
    </Animated.View>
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
    marginBottom: 16,
    textAlign: 'center',
  },
  graphContainer: {
    height: height * 0.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendText: {
    fontSize: 12,
  },
  infoContainer: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ConnectionsScreen;
