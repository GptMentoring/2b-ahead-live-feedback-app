import React from 'react';

export interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

export interface BarChartProps {
  data: BarChartData[];
  title?: string;
  showPercentages?: boolean;
  showValues?: boolean;
  className?: string;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  title,
  showPercentages = true,
  showValues = true,
  className = ''
}) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const defaultColors = [
    '#64162D', // Primary
    '#8E6D2F', // Gold
    '#065F46', // Success
    '#4A5568', // Accent
    '#8E2442', // Primary Light
    '#374151', // Text Muted
  ];

  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {title && <h3 className="text-lg font-black text-gray-900 mb-6">{title}</h3>}
      <div className="space-y-4">
        {data.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const barWidth = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
          const color = item.color || defaultColors[index % defaultColors.length];

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-700">{item.label}</span>
                <div className="flex items-center gap-3">
                  {showValues && (
                    <span className="text-sm font-bold text-gray-900">{item.value}</span>
                  )}
                  {showPercentages && (
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {percentage.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-8 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3"
                  style={{
                    width: `${barWidth}%`,
                    backgroundColor: color
                  }}
                  role="progressbar"
                  aria-valuenow={item.value}
                  aria-valuemin={0}
                  aria-valuemax={maxValue}
                  aria-label={`${item.label}: ${item.value}`}
                >
                  {barWidth > 15 && (
                    <span className="text-white font-bold text-xs">
                      {showValues ? item.value : percentage.toFixed(0) + '%'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
