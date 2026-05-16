import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/kyc', label: 'KYC Identité', icon: '🪪' },
  { to: '/entreprises', label: 'Entreprises', icon: '🏢' },
  { to: '/utilisateurs', label: 'Utilisateurs', icon: '👥' },
  { to: '/tontines', label: 'Tontines', icon: '💰' },
  { to: '/incidents', label: 'Incidents', icon: '⚠️' },
  { to: '/revenus', label: 'Revenus', icon: '📈' },
  { to: '/configuration', label: 'Config', icon: '⚙️' },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = () => {
    sessionStorage.removeItem('adminToken');
    navigate('/login');
  };

  const isActive = (to: string) => location.pathname === to;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Overlay mobile */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={[
        'fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 flex flex-col z-30 transition-transform duration-300',
        'lg:static lg:translate-x-0',
        menuOpen ? 'translate-x-0' : '-translate-x-full',
      ].join(' ')}>
        <div className="px-4 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/images/logo.png" alt="TontineChain" className="w-8 h-8 object-contain rounded-lg" />
            <span className="font-bold text-primary text-sm">Super Admin</span>
          </div>
          <button onClick={() => setMenuOpen(false)} className="lg:hidden text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {navLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setMenuOpen(false)}
              className={[
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors',
                isActive(l.to)
                  ? 'bg-primary text-white font-medium'
                  : 'text-gray-600 hover:bg-gray-50',
              ].join(' ')}
            >
              <span>{l.icon}</span>
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-100 sticky bottom-0 bg-white">
          <button onClick={logout} className="text-sm text-red-500 hover:text-red-700 w-full text-left font-medium">
            🚪 Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header mobile */}
        <header className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
          <button onClick={() => setMenuOpen(true)} className="p-2 rounded-lg text-gray-600 hover:bg-gray-100">
            ☰
          </button>
          <div className="flex items-center gap-2">
            <img src="/images/logo.png" alt="TontineChain" className="w-7 h-7 object-contain rounded-lg" />
            <span className="font-bold text-primary text-sm">Admin</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
