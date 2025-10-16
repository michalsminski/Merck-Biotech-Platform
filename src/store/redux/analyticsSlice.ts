import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AnalyticsData, DashboardData, ChartDataPoint } from '@/types';
import { analyticsApi } from '@/services/api';

interface AnalyticsState {
  dashboardData: DashboardData | null;
  chartData: ChartDataPoint[];
  recentAnalytics: AnalyticsData[];
  loading: boolean;
  error: string | null;
  selectedTimeRange: '7d' | '30d' | '90d' | '1y';
  selectedMetrics: string[];
}

const initialState: AnalyticsState = {
  dashboardData: null,
  chartData: [],
  recentAnalytics: [],
  loading: false,
  error: null,
  selectedTimeRange: '30d',
  selectedMetrics: ['purity', 'yield', 'efficiency'],
};

// Async thunks
export const fetchDashboardData = createAsyncThunk(
  'analytics/fetchDashboardData',
  async (timeRange: string = '30d') => {
    const response = await analyticsApi.getDashboardData(timeRange);
    return response.data;
  }
);

export const fetchChartData = createAsyncThunk(
  'analytics/fetchChartData',
  async ({ timeRange, metrics }: { timeRange: string; metrics: string[] }) => {
    const response = await analyticsApi.getChartData(timeRange, metrics);
    return response.data;
  }
);

export const fetchRecentAnalytics = createAsyncThunk(
  'analytics/fetchRecentAnalytics',
  async (limit: number = 10) => {
    const response = await analyticsApi.getRecentAnalytics(limit);
    return response.data;
  }
);

export const addAnalyticsData = createAsyncThunk(
  'analytics/addAnalyticsData',
  async (data: Omit<AnalyticsData, 'id' | 'timestamp'>) => {
    const response = await analyticsApi.createAnalyticsData(data);
    return response.data;
  }
);

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    setTimeRange: (state, action: PayloadAction<'7d' | '30d' | '90d' | '1y'>) => {
      state.selectedTimeRange = action.payload;
    },
    setSelectedMetrics: (state, action: PayloadAction<string[]>) => {
      state.selectedMetrics = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateChartData: (state, action: PayloadAction<ChartDataPoint[]>) => {
      state.chartData = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Dashboard Data
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboardData = action.payload;
      })
      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch dashboard data';
      })
      // Fetch Chart Data
      .addCase(fetchChartData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChartData.fulfilled, (state, action) => {
        state.loading = false;
        state.chartData = action.payload;
      })
      .addCase(fetchChartData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch chart data';
      })
      // Fetch Recent Analytics
      .addCase(fetchRecentAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecentAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.recentAnalytics = action.payload;
      })
      .addCase(fetchRecentAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch recent analytics';
      })
      // Add Analytics Data
      .addCase(addAnalyticsData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addAnalyticsData.fulfilled, (state, action) => {
        state.loading = false;
        state.recentAnalytics.unshift(action.payload);
        // Update dashboard data if needed
        if (state.dashboardData) {
          state.dashboardData.recentAnalytics.unshift(action.payload);
        }
      })
      .addCase(addAnalyticsData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to add analytics data';
      });
  },
});

export const { setTimeRange, setSelectedMetrics, clearError, updateChartData } =
  analyticsSlice.actions;

export default analyticsSlice.reducer;
