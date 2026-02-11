import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({ children, className = '', hover = false, style }) => {
  const hoverClasses = hover ? 'hover:shadow-2xl hover:border-[#64162D]/20 cursor-pointer transition-all duration-300' : '';

  return (
    <div className={`bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border-2 border-gray-100 ${hoverClasses} ${className}`} style={style}>
      {children}
    </div>
  );
};

export interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className = '' }) => {
  return (
    <div className={`px-8 py-6 border-b-2 border-gray-100 ${className}`}>
      {children}
    </div>
  );
};

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const CardBody: React.FC<CardBodyProps> = ({ children, className = '' }) => {
  return (
    <div className={`px-8 py-6 ${className}`}>
      {children}
    </div>
  );
};

export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({ children, className = '' }) => {
  return (
    <div className={`px-8 py-6 border-t-2 border-gray-100 ${className}`}>
      {children}
    </div>
  );
};
