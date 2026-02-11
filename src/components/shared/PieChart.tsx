import React from 'react';

export interface PieChartData {
  label: string;
  value: number;
  color?: string;
}

export interface PieChartProps {
  data: PieChartData[];
  title?: string;
  size?: number;
  showLegend?: boolean;
  showPercentages?: boolean;
  className?: string;
}

export const PieChart: React.FC<PieChartProps> = ({
  data,
  title,
  size = 200,
  showLegend = true,
  showPercentages = true,
  className = ''
}) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const defaultColors = [
    '#64162D', // Primary
    '#8E6D2F', // Gold
    '#065F46', // Success
    '#4A5568', // Accent
    '#8E2442', // Primary Light
    '#374151', // Text Muted
  ];

  let currentAngle = -90;
  const segments = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    const startAngle = currentAngle;
    currentAngle += angle;

    return {
      ...item,
      percentage,
      startAngle,
      endAngle: currentAngle,
      color: item.color || defaultColors[index % defaultColors.length]
    };
  });

  const createArc = (startAngle: number, endAngle: number) => {
    const start = polarToCartesian(size / 2, size / 2, size / 2 - 10, endAngle);
    const end = polarToCartesian(size / 2, size / 2, size / 2 - 10, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      'M', size / 2, size / 2,
      'L', start.x, start.y,
      'A', size / 2 - 10, size / 2 - 10, 0, largeArcFlag, 0, end.x, end.y,
      'Z'
    ].join(' ');
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {title && <h3 className="text-lg font-black text-gray-900 mb-6">{title}</h3>}
      <div className="flex flex-col lg:flex-row items-center gap-8">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="flex-shrink-0"
          role="img"
          aria-label={`Pie chart showing ${title || 'data distribution'}`}
        >
          {segments.map((segment, index) => (
            <g key={index}>
              <path
                d={createArc(segment.startAngle, segment.endAngle)}
                fill={segment.color}
                className="transition-opacity hover:opacity-80 cursor-pointer"
              >
                <title>{`${segment.label}: ${segment.value} (${segment.percentage.toFixed(1)}%)`}</title>
              </path>
            </g>
          ))}
        </svg>
        {showLegend && (
          <div className="space-y-3 w-full">
            {segments.map((segment, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{ backgroundColor: segment.color }}
                  />
                  <span className="text-sm font-bold text-gray-700">{segment.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-gray-900">{segment.value}</span>
                  {showPercentages && (
                    <span className="text-xs text-gray-500 w-12 text-right">
                      {segment.percentage.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
