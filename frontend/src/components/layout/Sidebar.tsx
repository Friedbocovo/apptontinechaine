import React from 'react';
import { NavLink } from 'react-router-dom';
import Avatar from '../ui/Avatar';

interface SidebarItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  items: SidebarItem[];
  user?: { nom?: string; prenom?: string; photoProfil?: string; role?: string };
  collapsed?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ items, user, collapsed = false }) => (
  <aside className={`hidden md:flex flex-col bg-white border-r border-gray-200 h-screen sticky top-0 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
    {/* Logo */}
    <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
      <img src="/images/logo.png" alt="TontineChain" className="w-8 h-8 object-contain rounded-lg flex-shrink-0" />
      {!collapsed && <span className="font-bold text-primary text-lg">TontineChain</span>}
    </div>

    {/* Nav items */}
    <nav className="flex-1 px-2 py-4 space-y-1" aria-label="Navigation">
      {items.map(item => (
        <NavLink key={item.to} to={item.to}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
              isActive ? 'bg-primary/10 text-primary font-semibold' : 'text-gray-600 hover:bg-gray-50'
            }`
          }>
          <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>
          {!collapsed && <span className="text-sm">{item.label}</span>}
        </NavLink>
      ))}
    </nav>

    {/* User */}
    {user && !collapsed && (
      <div className="px-4 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3">
          <Avatar nom={user.nom} prenom={user.prenom} src={user.photoProfil} size="sm" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.prenom} {user.nom}</p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>
      </div>
    )}
  </aside>
);

export default Sidebar;
