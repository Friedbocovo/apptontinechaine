import React from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../ui/Avatar';

interface HeaderProps {
  user?: { nom?: string; prenom?: string; photoProfil?: string };
  notifCount?: number;
  onMenuToggle?: () => void;
  showMenu?: boolean;
}

const Header: React.FC<HeaderProps> = ({ user, notifCount = 0, onMenuToggle, showMenu = true }) => (
  <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between md:hidden">
    {showMenu && (
      <button onClick={onMenuToggle} className="p-2 rounded-lg text-gray-600 hover:bg-gray-100" aria-label="Menu">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    )}
    <Link to="/" className="font-bold text-primary text-lg">TontineChain</Link>
    <div className="flex items-center gap-2">
      <Link to="/notifications" className="relative p-2 rounded-lg text-gray-600 hover:bg-gray-100" aria-label="Notifications">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {notifCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-danger text-white text-xs rounded-full flex items-center justify-center">
            {notifCount > 9 ? '9+' : notifCount}
          </span>
        )}
      </Link>
      {user && (
        <Link to="/profil">
          <Avatar nom={user.nom} prenom={user.prenom} src={user.photoProfil} size="sm" />
        </Link>
      )}
    </div>
  </header>
);

export default Header;
