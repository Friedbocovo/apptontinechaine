import React from 'react';

interface FABProps {
  onClick: () => void;
  icon?: React.ReactNode;
  label?: string;
  className?: string;
  disabled?: boolean;
  title?: string;
}

const FAB: React.FC<FABProps> = ({ onClick, icon, label, className = '', disabled, title }) => (
  <button
    onClick={disabled ? undefined : onClick}
    title={title}
    className={`fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all md:hidden ${
      disabled ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary text-white hover:bg-primary/90 active:scale-95'
    } ${className}`}
    aria-label={label || 'Action'}
    disabled={disabled}
  >
    {icon || (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
    )}
  </button>
);

export default FAB;
