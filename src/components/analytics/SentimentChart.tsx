import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface SentimentChartProps {
  distribution: {
    positive: number;
    neutral: number;
    negative: number;
  };
  chartType?: 'pie' | 'bar';
  showPercentages?: boolean;
}

const COLORS = {
  positive: '#22c55e', // Green
  neutral: '#94a3b8',  // Gray
  negative: '#ef4444'  // Red
};

const SENTIMENT_LABELS = {
  positive: 'Positiv',
  neutral: 'Neutral',
  negative: 'Negativ'
};

export const SentimentChart: React.FC<SentimentChartProps> = ({
  distribution,
  chartType = 'pie',
  showPercentages = true
}) => {
  const total = distribution.positive + distribution.neutral + distribution.negative;

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <p className="text-gray-500">Keine Sentiment-Daten verfügbar</p>
      </div>
    );
  }

  const data = [
    {
      name: SENTIMENT_LABELS.positive,
      value: distribution.positive,
      percentage: ((distribution.positive / total) * 100).toFixed(1)
    },
    {
      name: SENTIMENT_LABELS.neutral,
      value: distribution.neutral,
      percentage: ((distribution.neutral / total) * 100).toFixed(1)
    },
    {
      name: SENTIMENT_LABELS.negative,
      value: distribution.negative,
      percentage: ((distribution.negative / total) * 100).toFixed(1)
    }
  ].filter(item => item.value > 0);

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: {
    cx?: number;
    cy?: number;
    midAngle?: number;
    innerRadius?: number;
    outerRadius?: number;
    percent?: number;
  }) => {
    if (
      cx === undefined ||
      cy === undefined ||
      midAngle === undefined ||
      innerRadius === undefined ||
      outerRadius === undefined ||
      percent === undefined
    ) {
      return null;
    }
    if (!showPercentages) return null;

    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        className="font-semibold text-sm"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (chartType === 'bar') {
    return (
      <div className="w-full">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip
              formatter={(value) => {
                const numValue = value as number;
                return [
                  showPercentages
                    ? `${numValue} (${((numValue / total) * 100).toFixed(1)}%)`
                    : numValue,
                  'Anzahl'
                ];
              }}
            />
            <Legend />
            <Bar dataKey="value" name="Anzahl">
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.name === SENTIMENT_LABELS.positive ? COLORS.positive :
                    entry.name === SENTIMENT_LABELS.neutral ? COLORS.neutral :
                    COLORS.negative
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {showPercentages && (
          <div className="mt-4 flex justify-around text-sm">
            {data.map((item, index) => (
              <div key={index} className="text-center">
                <div className="font-semibold text-lg">{item.percentage}%</div>
                <div className="text-gray-600">{item.name}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={CustomLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={
                  entry.name === SENTIMENT_LABELS.positive ? COLORS.positive :
                  entry.name === SENTIMENT_LABELS.neutral ? COLORS.neutral :
                  COLORS.negative
                }
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => {
              const numValue = value as number;
              return [
                showPercentages
                  ? `${numValue} (${((numValue / total) * 100).toFixed(1)}%)`
                  : numValue,
                'Anzahl'
              ];
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      {showPercentages && (
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded-lg" style={{ backgroundColor: `${COLORS.positive}20` }}>
            <div className="text-2xl font-bold" style={{ color: COLORS.positive }}>
              {data.find(d => d.name === SENTIMENT_LABELS.positive)?.percentage || 0}%
            </div>
            <div className="text-sm text-gray-600 mt-1">{SENTIMENT_LABELS.positive}</div>
            <div className="text-xs text-gray-500 mt-1">
              {distribution.positive} von {total}
            </div>
          </div>

          <div className="p-3 rounded-lg" style={{ backgroundColor: `${COLORS.neutral}20` }}>
            <div className="text-2xl font-bold" style={{ color: COLORS.neutral }}>
              {data.find(d => d.name === SENTIMENT_LABELS.neutral)?.percentage || 0}%
            </div>
            <div className="text-sm text-gray-600 mt-1">{SENTIMENT_LABELS.neutral}</div>
            <div className="text-xs text-gray-500 mt-1">
              {distribution.neutral} von {total}
            </div>
          </div>

          <div className="p-3 rounded-lg" style={{ backgroundColor: `${COLORS.negative}20` }}>
            <div className="text-2xl font-bold" style={{ color: COLORS.negative }}>
              {data.find(d => d.name === SENTIMENT_LABELS.negative)?.percentage || 0}%
            </div>
            <div className="text-sm text-gray-600 mt-1">{SENTIMENT_LABELS.negative}</div>
            <div className="text-xs text-gray-500 mt-1">
              {distribution.negative} von {total}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SentimentChart;
