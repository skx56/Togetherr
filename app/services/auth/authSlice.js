import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';

// Mock OTP verification (for demonstration only)
export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async ({ phoneNumber, otp }, { rejectWithValue }) => {
    try {
      // This would normally be an API call
      // For demo, we'll just simulate a server response
      console.log(`Verifying OTP ${otp} for phone number ${phoneNumber}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo purposes, any 6-digit code is valid
      if (otp.length === 6 && /^\d+$/.test(otp)) {
        return { phoneNumber, isVerified: true };
      } else {
        return rejectWithValue('Invalid OTP');
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (userData, { rejectWithValue }) => {
    try {
      // This would normally be an API call
      // For demo, we'll just simulate a server response
      console.log('Logging in with:', userData);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock user data
      const user = {
        id: 'user123',
        phoneNumber: userData.phoneNumber,
        name: userData.name || 'New User',
        hasCompletedOnboarding: false
      };
      
      // Store token securely
      await SecureStore.setItemAsync('userToken', 'demo-token');
      
      return user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      
      if (!token) {
        return rejectWithValue('No token found');
      }
      
      // Mock user data - in a real app, you'd validate the token with your backend
      return {
        id: 'user123',
        phoneNumber: '+1234567890',
        name: 'Returning User',
        hasCompletedOnboarding: true
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await SecureStore.deleteItemAsync('userToken');
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    phoneVerified: false
  },
  reducers: {
    setPhoneVerified: (state, action) => {
      state.phoneVerified = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // verifyOTP
      .addCase(verifyOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.phoneVerified = true;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // checkAuth
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      })
      
      // logout
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.user = null;
        state.phoneVerified = false;
      });
  }
});

export const { setPhoneVerified } = authSlice.actions;

export default authSlice.reducer;
