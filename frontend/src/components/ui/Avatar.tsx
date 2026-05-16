import React from 'react';

interface AvatarProps {
  nom?: string;
  prenom?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-xl' };

const Avatar: React.FC<AvatarProps> = ({ nom, prenom, src, size = 'md', className = '' }) => {
  const initiales = `${(prenom || '')[0] || ''}${(nom || '')[0] || ''}`.toUpperCase() || '?';
  const colors = ['bg-primary', 'bg-secondary', 'bg-danger', 'bg-teal-500', 'bg-purple-500'];
  const colorIndex = (nom?.charCodeAt(0) || 0) % colors.length;

  if (src) {
    return (
      <img src={src} alt={`${prenom} ${nom}`}
        className={`${sizeMap[size]} rounded-full object-cover ${className}`} />
    );
  }

  return (
    <div className={`${sizeMap[size]} ${colors[colorIndex]} rounded-full flex items-center justify-center text-white font-bold ${className}`}>
      {initiales}
    </div>
  );
};

export default Avatar;
