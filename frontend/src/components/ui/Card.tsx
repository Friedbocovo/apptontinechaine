import React from 'react';

interface CardProps { children: React.ReactNode; className?: string; }

export const Card: React.FC<CardProps> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 ${className}`}>
    {children}
  </div>
);

export const CardHeader: React.FC<CardProps> = ({ children, className = '' }) => (
  <div className={`px-5 py-4 border-b border-gray-100 ${className}`}>{children}</div>
);

export const CardBody: React.FC<CardProps> = ({ children, className = '' }) => (
  <div className={`px-5 py-4 ${className}`}>{children}</div>
);

export const CardFooter: React.FC<CardProps> = ({ children, className = '' }) => (
  <div className={`px-5 py-4 border-t border-gray-100 ${className}`}>{children}</div>
);

export default Card;
