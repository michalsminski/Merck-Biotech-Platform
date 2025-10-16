import React from 'react';
import {
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export interface ScatterDataPoint {
  x: number;
  y: number;
  z?: number;
  name?: string;
  color?: string;
}

export interface ScatterChartProps {
  data: ScatterDataPoint[];
  title?: string;
  height?: number;
  showGrid?: boolean;
  showTooltip?: boolean;
  xAxisLabel?: string;
  yAxisLabel?: string;
  className?: string;
  color?: string;
  size?: number;
  showRegression?: boolean;
}

const ScatterChart: React.FC<ScatterChartProps> = ({
  data,
  title,
  height = 300,
  showGrid = true,
  showTooltip = true,
  xAxisLabel,
  yAxisLabel,
  className,
  color = '#3b82f6',
  size = 6,
  showRegression = false,
}) => {
  const formatTooltipValue = (value: number, name: string) => {
    return [value.toFixed(2), name];
  };

  const formatTooltipLabel = (label: any, payload: any[]) => {
    if (payload && payload.length > 0) {
      const data = payload[0].payload;
      return `X: ${data.x.toFixed(2)}, Y: ${data.y.toFixed(2)}${data.z ? `, Z: ${data.z.toFixed(2)}` : ''}`;
    }
    return '';
  };

  return (
    <div className={`w-full ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <RechartsScatterChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 20,
          }}
        >
          {showGrid && (
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e5e7eb"
              opacity={0.3}
            />
          )}
          <XAxis
            type="number"
            dataKey="x"
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            label={xAxisLabel ? { value: xAxisLabel, position: 'insideBottom', offset: -10 } : undefined}
          />
          <YAxis
            type="number"
            dataKey="y"
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft' } : undefined}
          />
          {showTooltip && (
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              formatter={formatTooltipValue}
              labelFormatter={formatTooltipLabel}
            />
          )}
          <Scatter
            dataKey="y"
            fill={color}
            r={size}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || color} />
            ))}
          </Scatter>
        </RechartsScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScatterChart;
