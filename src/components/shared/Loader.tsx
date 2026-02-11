import React from 'react';

export interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  text?: string;
}

export const Loader: React.FC<LoaderProps> = ({ size = 'md', fullScreen = false, text }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-12 h-12 border-4',
    lg: 'w-16 h-16 border-4'
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-4">
      <div
        className={`${sizeClasses[size]} border-[#64162D] border-t-transparent rounded-full animate-spin`}
        role="status"
        aria-label="Loading"
      />
      {text && <p className="text-gray-700 font-bold">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
  circle?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  width = 'w-full',
  height = 'h-4',
  circle = false
}) => {
  const shapeClass = circle ? 'rounded-full' : 'rounded-lg';

  return (
    <div
      className={`${width} ${height} ${shapeClass} bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%] animate-pulse ${className}`}
      role="status"
      aria-label="Loading..."
    />
  );
};

export interface CardSkeletonProps {
  count?: number;
}

export const CardSkeleton: React.FC<CardSkeletonProps> = ({ count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border-2 border-gray-100 p-8">
          <Skeleton height="h-6" width="w-1/3" className="mb-4" />
          <Skeleton height="h-4" className="mb-2" />
          <Skeleton height="h-4" width="w-5/6" className="mb-2" />
          <Skeleton height="h-4" width="w-4/6" />
        </div>
      ))}
    </>
  );
};
