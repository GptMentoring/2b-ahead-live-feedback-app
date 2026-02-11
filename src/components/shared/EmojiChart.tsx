import React from 'react';

export interface EmojiChartData {
  emoji: string;
  label: string;
  value: number;
}

export interface EmojiChartProps {
  data: EmojiChartData[];
  title?: string;
  showPercentages?: boolean;
  showValues?: boolean;
  layout?: 'horizontal' | 'vertical';
  className?: string;
}

export const EmojiChart: React.FC<EmojiChartProps> = ({
  data,
  title,
  showPercentages = true,
  showValues = true,
  layout = 'vertical',
  className = ''
}) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const maxValue = Math.max(...data.map(d => d.value));

  if (layout === 'horizontal') {
    return (
      <div className={`bg-white rounded-2xl p-6 ${className}`}>
        {title && <h3 className="text-lg font-black text-gray-900 mb-6">{title}</h3>}
        <div className="flex items-end justify-around gap-4 h-64">
          {data.map((item, index) => {
            const percentage = total > 0 ? (item.value / total) * 100 : 0;
            const barHeight = maxValue > 0 ? (item.value / maxValue) * 100 : 0;

            return (
              <div key={index} className="flex flex-col items-center gap-2 flex-1">
                <div className="flex flex-col items-center gap-1">
                  {showValues && (
                    <span className="text-sm font-bold text-gray-900">{item.value}</span>
                  )}
                  {showPercentages && (
                    <span className="text-xs text-gray-500">{percentage.toFixed(0)}%</span>
                  )}
                </div>
                <div className="w-full bg-gray-100 rounded-t-2xl overflow-hidden flex items-end justify-center relative" style={{ height: '100%' }}>
                  <div
                    className="w-full bg-gradient-to-t from-[#64162D] to-[#8E2442] rounded-t-2xl transition-all duration-500 flex flex-col items-center justify-start pt-3"
                    style={{ height: `${barHeight}%` }}
                    role="progressbar"
                    aria-valuenow={item.value}
                    aria-valuemin={0}
                    aria-valuemax={maxValue}
                    aria-label={`${item.label}: ${item.value}`}
                  >
                    {barHeight > 15 && (
                      <span className="text-3xl">{item.emoji}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  {barHeight <= 15 && (
                    <span className="text-3xl mb-1">{item.emoji}</span>
                  )}
                  <span className="text-xs font-bold text-gray-700 text-center">{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Vertical layout (default)
  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {title && <h3 className="text-lg font-black text-gray-900 mb-6">{title}</h3>}
      <div className="space-y-4">
        {data.map((item, index) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;
          const barWidth = maxValue > 0 ? (item.value / maxValue) * 100 : 0;

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-sm font-bold text-gray-700">{item.label}</span>
                </div>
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
              <div className="w-full bg-gray-100 rounded-full h-10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#64162D] to-[#8E2442] transition-all duration-500 flex items-center justify-between px-4"
                  style={{ width: `${barWidth}%` }}
                  role="progressbar"
                  aria-valuenow={item.value}
                  aria-valuemin={0}
                  aria-valuemax={maxValue}
                  aria-label={`${item.label}: ${item.value}`}
                >
                  {barWidth > 15 && (
                    <span className="text-white font-bold text-sm">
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
