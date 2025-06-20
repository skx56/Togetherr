import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Mock data for demo purposes
const mockHangouts = [
  { 
    id: 'hangout1', 
    title: 'Coffee at Central Park',
    description: 'Let\'s grab coffee and walk around the park',
    activity: 'coffee and walk',
    createdBy: 'currentUser',
    createdAt: '2025-06-19T14:00:00Z',
    date: '2025-06-21T16:00:00Z',
    participants: ['friend1', 'friend2', 'friend4'],
    status: 'confirmed'
  },
  { 
    id: 'hangout2', 
    title: 'Movie Night',
    description: 'Watching the new action movie at Cinema City',
    activity: 'movie',
    createdBy: 'friend1',
    createdAt: '2025-06-18T18:30:00Z',
    date: '2025-06-22T19:00:00Z',
    participants: ['currentUser', 'friend3', 'friend5'],
    status: 'confirmed'
  },
  { 
    id: 'hangout3', 
    title: 'Beach Day',
    description: 'Spending the day at Sunset Beach, bring sunscreen!',
    activity: 'beach',
    createdBy: 'currentUser',
    createdAt: '2025-06-15T09:00:00Z',
    date: '2025-06-23T10:00:00Z',
    participants: ['friend2', 'friend6', 'friend7'],
    pendingApprovals: ['friend9'], // 2nd degree connection pending approval
    status: 'pending'
  }
];

export const fetchHangouts = createAsyncThunk(
  'hangouts/fetchHangouts',
  async (_, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return mockHangouts;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createHangout = createAsyncThunk(
  'hangouts/createHangout',
  async (hangoutData, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Creating hangout:', hangoutData);
      
      // Check if there are any 2nd-degree connections that need approval
      const needsApproval = hangoutData.participants.some(p => p.degree === 2);
      
      const newHangout = {
        id: `hangout-${Date.now()}`,
        createdBy: 'currentUser',
        createdAt: new Date().toISOString(),
        status: needsApproval ? 'pending' : 'confirmed',
        ...hangoutData
      };
      
      return newHangout;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const approveHangoutParticipant = createAsyncThunk(
  'hangouts/approveHangoutParticipant',
  async ({ hangoutId, participantId }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`Approving participant ${participantId} for hangout ${hangoutId}`);
      
      return { hangoutId, participantId };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const respondToHangoutInvite = createAsyncThunk(
  'hangouts/respondToHangoutInvite',
  async ({ hangoutId, response }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log(`Responding to hangout ${hangoutId} with: ${response}`);
      
      return { hangoutId, response };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const hangoutsSlice = createSlice({
  name: 'hangouts',
  initialState: {
    upcoming: [],
    pending: [],
    invites: [],
    isLoading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchHangouts
      .addCase(fetchHangouts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchHangouts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.upcoming = action.payload.filter(h => h.status === 'confirmed');
        state.pending = action.payload.filter(h => h.status === 'pending');
        state.invites = action.payload.filter(h => h.createdBy !== 'currentUser' && h.participants.includes('currentUser'));
      })
      .addCase(fetchHangouts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // createHangout
      .addCase(createHangout.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createHangout.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.status === 'confirmed') {
          state.upcoming.push(action.payload);
        } else {
          state.pending.push(action.payload);
        }
      })
      .addCase(createHangout.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // approveHangoutParticipant
      .addCase(approveHangoutParticipant.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(approveHangoutParticipant.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Find the hangout in pending
        const hangoutIndex = state.pending.findIndex(h => h.id === action.payload.hangoutId);
        
        if (hangoutIndex !== -1) {
          // Remove participant from pendingApprovals
          state.pending[hangoutIndex].pendingApprovals = state.pending[hangoutIndex].pendingApprovals
            .filter(id => id !== action.payload.participantId);
          
          // Add to participants
          state.pending[hangoutIndex].participants.push(action.payload.participantId);
          
          // If no more pending approvals, move to upcoming
          if (state.pending[hangoutIndex].pendingApprovals.length === 0) {
            state.pending[hangoutIndex].status = 'confirmed';
            state.upcoming.push(state.pending[hangoutIndex]);
            state.pending.splice(hangoutIndex, 1);
          }
        }
      })
      .addCase(approveHangoutParticipant.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // respondToHangoutInvite
      .addCase(respondToHangoutInvite.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(respondToHangoutInvite.fulfilled, (state, action) => {
        state.isLoading = false;
        
        // Remove from invites
        const inviteIndex = state.invites.findIndex(h => h.id === action.payload.hangoutId);
        
        if (inviteIndex !== -1) {
          if (action.payload.response === 'accept') {
            // Move to upcoming
            state.invites[inviteIndex].status = 'confirmed';
            state.upcoming.push(state.invites[inviteIndex]);
          }
          
          state.invites.splice(inviteIndex, 1);
        }
      })
      .addCase(respondToHangoutInvite.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  }
});

export default hangoutsSlice.reducer;
