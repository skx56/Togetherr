import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Dimensions, StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import Svg, { Circle, Line, G, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../config/ThemeProvider';

const { width, height } = Dimensions.get('window');

/**
 * ConnectionGraph component - Visualizes the user's social network as a force-directed graph
 * 
 * @param {Object} props
 * @param {Array} props.nodes - Node data with positions
 * @param {Array} props.links - Connection data between nodes
 * @param {Function} props.onNodePress - Callback when a node is pressed
 * @param {Object} props.selectedNode - Currently selected node
 * @param {Array} props.firstDegree - First-degree connections
 * @param {Array} props.secondDegree - Second-degree connections
 * @param {boolean} props.isLoading - Whether graph data is loading
 */
const ConnectionGraph = ({
  nodes,
  links,
  onNodePress,
  selectedNode,
  firstDegree,
  secondDegree,
  isLoading
}) => {
  const { colors } = useTheme();
  
  // Calculate connection strength based on frequency/recency of hangouts
  // This would be more sophisticated in a real app
  const getConnectionStrength = (nodeId) => {
    if (nodeId === 'currentUser') return 1;
    
    const connection = firstDegree.find(conn => conn.id === nodeId) || 
                       secondDegree.find(conn => conn.id === nodeId);
                       
    return connection?.strength || 0.5;
  };

  // Render loading state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          Loading your social network...
        </Text>
      </View>
    );
  }

  return (
    <Svg width={width} height={height * 0.6}>
      {/* Links */}
      {links.map((link, index) => {
        const source = nodes.find(n => n.id === link.source);
        const target = nodes.find(n => n.id === link.target);
        
        if (!source || !target) return null;
        
        const isMutualConnection = source.id !== 'currentUser' && target.id !== 'currentUser';
        const linkStrength = link.strength || 0.5;
        
        return (
          <Line
            key={`link-${index}`}
            x1={source.x}
            y1={source.y}
            x2={target.x}
            y2={target.y}
            stroke={isMutualConnection ? colors.secondary : colors.primary}
            strokeWidth={isMutualConnection ? 1 : 2 * linkStrength}
            strokeOpacity={0.6}
            strokeDasharray={isMutualConnection ? "4 2" : null}
          />
        );
      })}
      
      {/* Nodes */}
      {nodes.map((node, index) => {
        const isCurrentUser = node.id === 'currentUser';
        const isFirstDegree = !isCurrentUser && firstDegree.some(conn => conn.id === node.id);
        const isSecondDegree = !isCurrentUser && secondDegree.some(conn => conn.id === node.id);
        const isSelected = selectedNode && selectedNode.id === node.id;
        
        let nodeColor;
        if (isCurrentUser) nodeColor = colors.primary;
        else if (isFirstDegree) nodeColor = colors.secondary;
        else nodeColor = colors.accent;
        
        // Connection strength visual indicator
        const connectionStrength = getConnectionStrength(node.id);
        const strengthOpacity = 0.3 + (connectionStrength * 0.7);
        
        return (
          <G key={`node-${index}`}>
            {/* Connection strength indicator (outer ring) */}
            {!isCurrentUser && (
              <Circle
                cx={node.x}
                cy={node.y}
                r={node.radius + 4}
                fill={nodeColor}
                opacity={strengthOpacity * 0.3}
              />
            )}
            
            {/* Main node circle */}
            <Circle
              cx={node.x}
              cy={node.y}
              r={isSelected ? node.radius + 2 : node.radius}
              fill={nodeColor}
              opacity={isSelected ? 1 : strengthOpacity}
              onPress={() => onNodePress(node)}
            />
            
            {/* Display label for current user and selected node */}
            {(isCurrentUser || isSelected) && (
              <SvgText
                x={node.x}
                y={node.y + 5}
                textAnchor="middle"
                fill="white"
                fontSize={isCurrentUser ? 12 : 10}
                fontWeight="bold"
              >
                {isCurrentUser ? 'You' : node.name.split(' ')[0]}
              </SvgText>
            )}
          </G>
        );
      })}
    </Svg>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
});

export default ConnectionGraph;
