import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Enhanced mock data for demo purposes with connection strengths
const mockConnections = [
  { id: 'friend1', name: 'Alex Johnson', bio: 'Music lover & hiking enthusiast', imageUrl: 'https://randomuser.me/api/portraits/men/32.jpg', degree: 1, strength: 0.9 },
  { id: 'friend2', name: 'Jamie Smith', bio: 'Food blogger & coffee addict', imageUrl: 'https://randomuser.me/api/portraits/women/44.jpg', degree: 1, strength: 0.8 },
  { id: 'friend3', name: 'Taylor Wilson', bio: 'Tech geek & movie buff', imageUrl: 'https://randomuser.me/api/portraits/men/62.jpg', degree: 1, strength: 0.7 },
  { id: 'friend4', name: 'Jordan Lee', bio: 'Fitness coach & adventure seeker', imageUrl: 'https://randomuser.me/api/portraits/women/58.jpg', degree: 1, strength: 0.9 },
  { id: 'friend5', name: 'Casey Brown', bio: 'Photographer & travel enthusiast', imageUrl: 'https://randomuser.me/api/portraits/men/91.jpg', degree: 1, strength: 0.6 },
  { id: 'friend6', name: 'Avery Miller', bio: 'Artist & design lover', imageUrl: 'https://randomuser.me/api/portraits/women/29.jpg', degree: 1, strength: 0.5 },
  { id: 'friend7', name: 'Riley Davis', bio: 'Writer & bookworm', imageUrl: 'https://randomuser.me/api/portraits/men/45.jpg', degree: 1, strength: 0.4 },
  { id: 'friend8', name: 'Morgan Clark', bio: 'Chef & foodie', imageUrl: 'https://randomuser.me/api/portraits/women/63.jpg', degree: 1, strength: 0.7 },
  { id: 'friend9', name: 'Sam Garcia', bio: 'Software developer & gamer', imageUrl: 'https://randomuser.me/api/portraits/men/75.jpg', degree: 2, mutualFriends: ['friend1', 'friend3'], strength: 0.3 },
  { id: 'friend10', name: 'Quinn Martinez', bio: 'Yoga instructor & wellness advocate', imageUrl: 'https://randomuser.me/api/portraits/women/81.jpg', degree: 2, mutualFriends: ['friend2'], strength: 0.4 },
  { id: 'friend11', name: 'Drew Lopez', bio: 'Musician & concert goer', imageUrl: 'https://randomuser.me/api/portraits/men/22.jpg', degree: 2, mutualFriends: ['friend4', 'friend5'], strength: 0.5 },
  { id: 'friend12', name: 'Reese Rodriguez', bio: 'Entrepreneur & business coach', imageUrl: 'https://randomuser.me/api/portraits/women/15.jpg', degree: 2, mutualFriends: ['friend6'], strength: 0.2 },
  { id: 'friend13', name: 'Finley Hall', bio: 'Architect & design enthusiast', imageUrl: 'https://randomuser.me/api/portraits/men/36.jpg', degree: 2, mutualFriends: ['friend7', 'friend8'], strength: 0.4 },
  { id: 'friend14', name: 'Parker Young', bio: 'Environmental scientist & nature lover', imageUrl: 'https://randomuser.me/api/portraits/women/55.jpg', degree: 2, mutualFriends: ['friend1'], strength: 0.3 },
  { id: 'friend15', name: 'Rowan Moore', bio: 'Teacher & education advocate', imageUrl: 'https://randomuser.me/api/portraits/men/18.jpg', degree: 2, mutualFriends: ['friend2', 'friend7'], strength: 0.6 }
];

// Connection Graph data structure for visualization
const generateGraphData = (connections) => {
  const nodes = connections.map(conn => ({
    id: conn.id,
    name: conn.name,
    imageUrl: conn.imageUrl,
    degree: conn.degree,
    strength: conn.strength || 0.5
  }));
  
  // Add the current user
  nodes.unshift({
    id: 'currentUser',
    name: 'You',
    imageUrl: 'https://randomuser.me/api/portraits/men/1.jpg',
    degree: 0,
    strength: 1
  });
  
  // Generate links
  const links = [];
  
  // Direct connections to current user
  connections.filter(conn => conn.degree === 1).forEach(conn => {
    links.push({
      source: 'currentUser',
      target: conn.id,
      value: 1,
      strength: conn.strength || 0.5
    });
  });
  
  // Second degree connections
  connections.filter(conn => conn.degree === 2).forEach(conn => {
    conn.mutualFriends.forEach(friendId => {
      links.push({
        source: friendId,
        target: conn.id,
        value: 1,
        strength: conn.strength || 0.3
      });
    });
  });
  
  return { nodes, links };
};

export const fetchConnections = createAsyncThunk(
  'connections/fetchConnections',
  async (_, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return mockConnections;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const selectFriendsForOnboarding = createAsyncThunk(
  'connections/selectFriendsForOnboarding',
  async (selectedFriendIds, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // This would normally update the server with the user's selected friends
      console.log('Selected friends for onboarding:', selectedFriendIds);
      
      // Return only the selected friends as first-degree connections
      return mockConnections.filter(conn => selectedFriendIds.includes(conn.id));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendConnectionRequest = createAsyncThunk(
  'connections/sendConnectionRequest',
  async ({ userId, message }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`Sending connection request to ${userId} with message: ${message}`);
      
      return { userId, status: 'pending' };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const approveConnection = createAsyncThunk(
  'connections/approveConnection',
  async ({ requestId, secondDegreeUserId }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`Approving connection request ${requestId} for user ${secondDegreeUserId}`);
      
      // Find the connection that was approved
      const approvedConnection = mockConnections.find(conn => conn.id === secondDegreeUserId);
      
      if (!approvedConnection) {
        return rejectWithValue('Connection not found');
      }
      
      // In a real app, this would update the server
      return {
        ...approvedConnection,
        degree: 1 // Upgrade to first-degree connection
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const searchConnections = createAsyncThunk(
  'connections/searchConnections',
  async (searchQuery, { getState, rejectWithValue }) => {
    try {
      // In a real app, this would be an API call
      // For demo, we'll search the existing connections
      const { connections } = getState();
      const allConnections = [...connections.firstDegree, ...connections.secondDegree];
      
      if (!searchQuery) return [];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const results = allConnections.filter(conn => 
        conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conn.bio.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      return results;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const connectionsSlice = createSlice({
  name: 'connections',
  initialState: {
    firstDegree: [],
    secondDegree: [],
    pendingRequests: [],
    graphData: { nodes: [], links: [] },
    searchResults: [],
    isLoading: false,
    isSearching: false,
    error: null
  },
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.isSearching = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchConnections
      .addCase(fetchConnections.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConnections.fulfilled, (state, action) => {
        state.isLoading = false;
        state.firstDegree = action.payload.filter(conn => conn.degree === 1);
        state.secondDegree = action.payload.filter(conn => conn.degree === 2);
        state.graphData = generateGraphData(action.payload);
      })
      .addCase(fetchConnections.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // selectFriendsForOnboarding
      .addCase(selectFriendsForOnboarding.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(selectFriendsForOnboarding.fulfilled, (state, action) => {
        state.isLoading = false;
        state.firstDegree = action.payload;
        // After onboarding, we'll need to refetch to get updated second-degree connections
      })
      .addCase(selectFriendsForOnboarding.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // sendConnectionRequest
      .addCase(sendConnectionRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendConnectionRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pendingRequests.push({
          id: `req-${Date.now()}`,
          userId: action.payload.userId,
          status: action.payload.status,
          createdAt: new Date().toISOString()
        });
      })
      .addCase(sendConnectionRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // approveConnection
      .addCase(approveConnection.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(approveConnection.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Remove from second degree
        state.secondDegree = state.secondDegree.filter(conn => conn.id !== action.payload.id);
        
        // Add to first degree
        state.firstDegree.push(action.payload);
        
        // Update pending requests
        const requestIndex = state.pendingRequests.findIndex(req => req.userId === action.payload.id);
        if (requestIndex !== -1) {
          state.pendingRequests[requestIndex].status = 'approved';
        }
        
        // Update graph data
        state.graphData = generateGraphData([...state.firstDegree, ...state.secondDegree]);
      })
      .addCase(approveConnection.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // searchConnections
      .addCase(searchConnections.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchConnections.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload;
      })
      .addCase(searchConnections.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload;
      });
  }
});

export const { clearSearchResults } = connectionsSlice.actions;

export default connectionsSlice.reducer;
