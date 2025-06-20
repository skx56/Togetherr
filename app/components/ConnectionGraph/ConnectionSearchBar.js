import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, FlatList, Text, Image, ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../config/ThemeProvider';

/**
 * ConnectionSearchBar component - Search bar for finding connections
 * 
 * @param {Object} props
 * @param {string} props.searchQuery - Current search query
 * @param {Function} props.onSearchChange - Callback when search query changes
 * @param {Array} props.results - Search results to display
 * @param {boolean} props.searching - Whether search is in progress
 * @param {Function} props.onResultPress - Callback when a search result is pressed
 */
const ConnectionSearchBar = ({
  searchQuery,
  onSearchChange,
  results,
  searching,
  onResultPress
}) => {
  const { colors } = useTheme();
  
  const renderResults = () => {
    if (!searchQuery) return null;
    
    return (
      <View style={[styles.searchResults, { backgroundColor: colors.card }]}>
        {searching ? (
          <ActivityIndicator color={colors.primary} />
        ) : results.length > 0 ? (
          <FlatList
            data={results}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.resultItem}
                onPress={() => onResultPress(item)}
              >
                <Image 
                  source={{ uri: item.imageUrl }} 
                  style={styles.resultImage} 
                />
                <View style={styles.resultInfo}>
                  <Text style={[styles.resultName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.resultDegree, { color: colors.text }]}>
                    {item.degree === 1 ? '1st' : '2nd'} degree
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            style={{ maxHeight: 200 }}
          />
        ) : (
          <Text style={[styles.noResults, { color: colors.text }]}>No connections found</Text>
        )}
      </View>
    );
  };
  
  return (
    <View style={styles.container}>
      <View style={[styles.searchBar, { backgroundColor: colors.card }]}>
        <Ionicons name="search" size={20} color={colors.text} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search connections..."
          placeholderTextColor={colors.border}
          value={searchQuery}
          onChangeText={onSearchChange}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => onSearchChange('')}>
            <Ionicons name="close-circle" size={20} color={colors.text} />
          </TouchableOpacity>
        ) : null}
      </View>
      {renderResults()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    zIndex: 100,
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
  searchResults: {
    position: 'absolute',
    top: 55,
    left: 0,
    right: 0,
    borderRadius: 8,
    padding: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  resultImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontWeight: '600',
    fontSize: 16,
  },
  resultDegree: {
    fontSize: 12,
    opacity: 0.7,
  },
  noResults: {
    padding: 16,
    textAlign: 'center',
  },
});

export default ConnectionSearchBar;
