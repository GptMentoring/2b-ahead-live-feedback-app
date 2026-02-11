import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'live' | 'ended' | 'draft' | 'pending' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'draft',
  size = 'md',
  className = ''
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-bold rounded-full';

  const sizeClasses = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-2 text-sm'
  };

  const variantClasses = {
    live: 'bg-green-100 text-green-800 border-2 border-green-300',
    ended: 'bg-gray-100 text-gray-800 border-2 border-gray-300',
    draft: 'bg-blue-100 text-blue-800 border-2 border-blue-300',
    pending: 'bg-yellow-100 text-yellow-800 border-2 border-yellow-300',
    success: 'bg-emerald-100 text-emerald-800 border-2 border-emerald-300',
    warning: 'bg-orange-100 text-orange-800 border-2 border-orange-300',
    danger: 'bg-red-100 text-red-800 border-2 border-red-300'
  };

  const pulseClass = variant === 'live' ? 'animate-pulse' : '';

  return (
    <span className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${pulseClass} ${className}`}>
      {variant === 'live' && (
        <span className="w-2 h-2 bg-green-600 rounded-full mr-2 animate-ping absolute" />
      )}
      {variant === 'live' && <span className="w-2 h-2 bg-green-600 rounded-full mr-2" />}
      {children}
    </span>
  );
};
