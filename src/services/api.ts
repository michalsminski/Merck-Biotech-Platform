import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiResponse, ApiError, Recipe, AnalyticsData, DashboardData, ChartDataPoint } from '@/types';

class ApiClient {
  private client: AxiosInstance;
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

  constructor() {
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        const apiError: ApiError = {
          message: error.response?.data?.message || error.message || 'An unexpected error occurred',
          code: error.response?.status?.toString() || 'UNKNOWN',
          details: error.response?.data,
        };

        // Handle specific error codes
        if (error.response?.status === 401) {
          // Unauthorized - redirect to login
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }

        return Promise.reject(apiError);
      }
    );
  }

  private getCacheKey(url: string, params?: any): string {
    return `${url}${params ? JSON.stringify(params) : ''}`;
  }

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  private setCache<T>(key: string, data: T, ttl: number = 300000): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  private async request<T>(
    config: AxiosRequestConfig,
    useCache: boolean = false,
    cacheTtl: number = 300000
  ): Promise<ApiResponse<T>> {
    const cacheKey = useCache ? this.getCacheKey(config.url || '', config.params) : null;

    // Check cache first
    if (useCache && cacheKey) {
      const cached = this.getFromCache<ApiResponse<T>>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    try {
      const response: AxiosResponse<ApiResponse<T>> = await this.client.request(config);
      
      // Cache successful responses
      if (useCache && cacheKey && response.data.success) {
        this.setCache(cacheKey, response.data, cacheTtl);
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Recipe API methods
  async getRecipes(): Promise<ApiResponse<Recipe[]>> {
    return this.request<Recipe[]>({ method: 'GET', url: '/recipes' }, true);
  }

  async getRecipe(id: string): Promise<ApiResponse<Recipe>> {
    return this.request<Recipe>({ method: 'GET', url: `/recipes/${id}` }, true);
  }

  async createRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Recipe>> {
    return this.request<Recipe>({ method: 'POST', url: '/recipes', data: recipe });
  }

  async updateRecipe(id: string, updates: Partial<Recipe>): Promise<ApiResponse<Recipe>> {
    return this.request<Recipe>({ method: 'PUT', url: `/recipes/${id}`, data: updates });
  }

  async deleteRecipe(id: string): Promise<ApiResponse<void>> {
    return this.request<void>({ method: 'DELETE', url: `/recipes/${id}` });
  }

  // Analytics API methods
  async getDashboardData(timeRange: string = '30d'): Promise<ApiResponse<DashboardData>> {
    return this.request<DashboardData>(
      { method: 'GET', url: '/analytics/dashboard', params: { timeRange } },
      true,
      60000 // 1 minute cache for dashboard data
    );
  }

  async getChartData(timeRange: string, metrics: string[]): Promise<ApiResponse<ChartDataPoint[]>> {
    return this.request<ChartDataPoint[]>(
      { method: 'GET', url: '/analytics/charts', params: { timeRange, metrics } },
      true,
      300000 // 5 minute cache for chart data
    );
  }

  async getRecentAnalytics(limit: number = 10): Promise<ApiResponse<AnalyticsData[]>> {
    return this.request<AnalyticsData[]>(
      { method: 'GET', url: '/analytics/recent', params: { limit } },
      true,
      120000 // 2 minute cache for recent analytics
    );
  }

  async createAnalyticsData(data: Omit<AnalyticsData, 'id' | 'timestamp'>): Promise<ApiResponse<AnalyticsData>> {
    return this.request<AnalyticsData>({ method: 'POST', url: '/analytics', data });
  }

  // Utility methods
  clearCache(): void {
    this.cache.clear();
  }

  clearCacheByPattern(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export individual API modules for better organization
export const recipeApi = {
  getRecipes: () => apiClient.getRecipes(),
  getRecipe: (id: string) => apiClient.getRecipe(id),
  createRecipe: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>) => apiClient.createRecipe(recipe),
  updateRecipe: (id: string, updates: Partial<Recipe>) => apiClient.updateRecipe(id, updates),
  deleteRecipe: (id: string) => apiClient.deleteRecipe(id),
};

export const analyticsApi = {
  getDashboardData: (timeRange: string = '30d') => apiClient.getDashboardData(timeRange),
  getChartData: (timeRange: string, metrics: string[]) => apiClient.getChartData(timeRange, metrics),
  getRecentAnalytics: (limit: number = 10) => apiClient.getRecentAnalytics(limit),
  createAnalyticsData: (data: Omit<AnalyticsData, 'id' | 'timestamp'>) => apiClient.createAnalyticsData(data),
};
