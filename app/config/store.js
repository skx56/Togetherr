import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../services/auth/authSlice';
import connectionsReducer from '../services/connections/connectionsSlice';
import hangoutsReducer from '../services/hangouts/hangoutsSlice';
import userReducer from '../services/user/userSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    connections: connectionsReducer,
    hangouts: hangoutsReducer,
    user: userReducer
  },
});

export default store;
