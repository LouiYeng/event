import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Async thunks for report operations
export const generateEventReport = createAsyncThunk(
  'reports/generateEventReport',
  async ({ startDate, endDate, eventType }, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      const response = await axios.post(
        `${API_URL}/reports/events`,
        { startDate, endDate, eventType },
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

export const generateAttendanceReport = createAsyncThunk(
  'reports/generateAttendanceReport',
  async ({ eventId }, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      const response = await axios.get(`${API_URL}/reports/attendance/${eventId}`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

export const generateRevenueReport = createAsyncThunk(
  'reports/generateRevenueReport',
  async ({ startDate, endDate }, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      const response = await axios.post(
        `${API_URL}/reports/revenue`,
        { startDate, endDate },
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

export const exportReport = createAsyncThunk(
  'reports/exportReport',
  async ({ reportData, format }, { rejectWithValue, getState }) => {
    try {
      const { auth } = getState();
      const response = await axios.post(
        `${API_URL}/reports/export`,
        { reportData, format },
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
          responseType: 'blob',
        }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

const initialState = {
  eventReport: null,
  attendanceReport: null,
  revenueReport: null,
  isLoading: false,
  error: null,
  exportLoading: false,
};

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearReports: (state) => {
      state.eventReport = null;
      state.attendanceReport = null;
      state.revenueReport = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Generate Event Report
      .addCase(generateEventReport.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateEventReport.fulfilled, (state, action) => {
        state.isLoading = false;
        state.eventReport = action.payload;
        state.error = null;
      })
      .addCase(generateEventReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Generate Attendance Report
      .addCase(generateAttendanceReport.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateAttendanceReport.fulfilled, (state, action) => {
        state.isLoading = false;
        state.attendanceReport = action.payload;
        state.error = null;
      })
      .addCase(generateAttendanceReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Generate Revenue Report
      .addCase(generateRevenueReport.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(generateRevenueReport.fulfilled, (state, action) => {
        state.isLoading = false;
        state.revenueReport = action.payload;
        state.error = null;
      })
      .addCase(generateRevenueReport.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Export Report
      .addCase(exportReport.pending, (state) => {
        state.exportLoading = true;
        state.error = null;
      })
      .addCase(exportReport.fulfilled, (state, action) => {
        state.exportLoading = false;
        state.error = null;
      })
      .addCase(exportReport.rejected, (state, action) => {
        state.exportLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearReports } = reportSlice.actions;
export default reportSlice.reducer;