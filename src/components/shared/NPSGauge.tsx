import React from 'react';

export interface NPSGaugeProps {
  score: number; // -100 to 100
  title?: string;
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const NPSGauge: React.FC<NPSGaugeProps> = ({
  score,
  title = 'Net Promoter Score',
  showScore = true,
  size = 'md',
  className = ''
}) => {
  // Clamp score between -100 and 100
  const clampedScore = Math.max(-100, Math.min(100, score));

  // Convert score to percentage (0-100% for gauge display)
  const percentage = ((clampedScore + 100) / 200) * 100;

  // Determine color based on NPS ranges
  const getColor = (nps: number) => {
    if (nps >= 50) return '#065F46'; // Excellent (green)
    if (nps >= 30) return '#8E6D2F'; // Good (gold)
    if (nps >= 0) return '#4A5568'; // Acceptable (gray)
    return '#DC2626'; // Needs improvement (red)
  };

  const getLabel = (nps: number) => {
    if (nps >= 50) return 'Exzellent';
    if (nps >= 30) return 'Gut';
    if (nps >= 0) return 'Akzeptabel';
    return 'Verbesserungsbedarf';
  };

  const color = getColor(clampedScore);
  const label = getLabel(clampedScore);

  const sizeClasses = {
    sm: { width: 150, height: 100 },
    md: { width: 250, height: 150 },
    lg: { width: 350, height: 200 }
  };

  const dimensions = sizeClasses[size];
  const radius = dimensions.width * 0.35;
  const strokeWidth = dimensions.width * 0.08;
  const centerX = dimensions.width / 2;
  const centerY = dimensions.height - 20;

  // Calculate arc path
  const startAngle = 180;
  const endAngle = 0;
  const valueAngle = startAngle - (percentage / 100) * 180;

  const polarToCartesian = (angle: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(rad),
      y: centerY - radius * Math.sin(rad)
    };
  };

  const backgroundArc = () => {
    const start = polarToCartesian(startAngle);
    const end = polarToCartesian(endAngle);
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
  };

  const valueArc = () => {
    const start = polarToCartesian(startAngle);
    const end = polarToCartesian(valueAngle);
    const largeArc = percentage > 50 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  };

  return (
    <div className={`bg-white rounded-2xl p-6 flex flex-col items-center ${className}`}>
      {title && <h3 className="text-lg font-black text-gray-900 mb-4">{title}</h3>}

      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        className="mb-4"
        role="img"
        aria-label={`NPS Score: ${clampedScore}`}
      >
        {/* Background arc */}
        <path
          d={backgroundArc()}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Value arc */}
        <path
          d={valueArc()}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="transition-all duration-500"
        />

        {/* Center text */}
        {showScore && (
          <>
            <text
              x={centerX}
              y={centerY - 10}
              textAnchor="middle"
              className="font-black"
              style={{ fontSize: dimensions.width * 0.15, fill: color }}
            >
              {clampedScore.toFixed(0)}
            </text>
            <text
              x={centerX}
              y={centerY + 15}
              textAnchor="middle"
              className="font-bold"
              style={{ fontSize: dimensions.width * 0.08, fill: '#6B7280' }}
            >
              {label}
            </text>
          </>
        )}
      </svg>

      {/* Legend */}
      <div className="flex items-center justify-between w-full text-xs text-gray-500 font-bold">
        <span>-100</span>
        <span>0</span>
        <span>+100</span>
      </div>
    </div>
  );
};
