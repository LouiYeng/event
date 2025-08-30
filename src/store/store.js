import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import eventSlice from './slices/eventSlice';
import themeSlice from './slices/themeSlice';
import reportSlice from './slices/reportSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    events: eventSlice,
    theme: themeSlice,
    reports: reportSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;