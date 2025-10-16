import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/redux/hooks';
import { fetchDashboardData, fetchChartData, setTimeRange } from '@/store/redux/analyticsSlice';
import { Card, CardHeader, CardContent } from '@/components/ui';
import { LineChart, BarChart, PieChart } from '@/components/charts';
import { TrendingUp, TrendingDown, Activity, Clock } from 'lucide-react';

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const { dashboardData, chartData, loading, selectedTimeRange } = useAppSelector(
    (state) => state.analytics
  );

  useEffect(() => {
    dispatch(fetchDashboardData(selectedTimeRange));
    dispatch(fetchChartData({ timeRange: selectedTimeRange, metrics: ['purity', 'yield', 'efficiency'] }));
  }, [dispatch, selectedTimeRange]);

  const handleTimeRangeChange = (timeRange: '7d' | '30d' | '90d' | '1y') => {
    dispatch(setTimeRange(timeRange));
  };

  const timeRangeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' },
  ];

  const qualityMetrics = dashboardData?.chartData.filter(d => d.category === 'quality') || [];
  const efficiencyMetrics = dashboardData?.chartData.filter(d => d.category === 'efficiency') || [];

  const recipeDistribution = [
    { name: 'Synthesis', value: 35, color: '#3b82f6' },
    { name: 'Purification', value: 25, color: '#10b981' },
    { name: 'Analysis', value: 20, color: '#f59e0b' },
    { name: 'Formulation', value: 15, color: '#ef4444' },
    { name: 'Testing', value: 5, color: '#8b5cf6' },
  ];

  if (loading && !dashboardData) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex space-x-2">
          {timeRangeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleTimeRangeChange(option.value as any)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                selectedTimeRange === option.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Recipes</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.totalRecipes || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Recipes</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.activeRecipes || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completed Today</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.completedToday || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingDown className="h-8 w-8 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Quality Score</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {dashboardData?.qualityScore?.toFixed(1) || '0.0'}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Trends */}
        <Card>
          <CardHeader title="Quality Trends" />
          <CardContent>
            <LineChart
              data={qualityMetrics}
              lines={[
                { dataKey: 'value', name: 'Quality Score', color: '#3b82f6' },
              ]}
              height={300}
              xAxisLabel="Date"
              yAxisLabel="Quality Score (%)"
            />
          </CardContent>
        </Card>

        {/* Efficiency Metrics */}
        <Card>
          <CardHeader title="Efficiency Metrics" />
          <CardContent>
            <BarChart
              data={efficiencyMetrics}
              bars={[
                { dataKey: 'value', name: 'Efficiency', color: '#10b981' },
              ]}
              height={300}
              xAxisLabel="Date"
              yAxisLabel="Efficiency (%)"
            />
          </CardContent>
        </Card>

        {/* Recipe Distribution */}
        <Card>
          <CardHeader title="Recipe Distribution by Category" />
          <CardContent>
            <PieChart
              data={recipeDistribution}
              height={300}
              showLabel={true}
              labelFormat={(value, name) => `${value}%`}
            />
          </CardContent>
        </Card>

        {/* Recent Analytics */}
        <Card>
          <CardHeader title="Recent Analytics" />
          <CardContent>
            <div className="space-y-4">
              {dashboardData?.recentAnalytics.slice(0, 5).map((analytics, index) => (
                <div key={analytics.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">
                      Recipe {analytics.recipeId}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(analytics.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">
                      {analytics.quality.purity.toFixed(1)}%
                    </p>
                    <p className="text-sm text-gray-500">Purity</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
