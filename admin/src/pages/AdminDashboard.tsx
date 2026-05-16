import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem('adminToken');
    if (!token) { navigate('/login'); return; }
    api.get('/admin/dashboard')
      .then(r => setStats(r.data))
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tableau de bord</h1>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Utilisateurs', value: stats.totalUtilisateurs || 0, icon: '👥', color: 'bg-blue-50 border-blue-100' },
            { label: 'Tontines', value: stats.totalTontines || 0, icon: '💰', color: 'bg-green-50 border-green-100' },
            { label: 'KYC en attente', value: stats.kycEnAttente || 0, icon: '🪪', color: 'bg-yellow-50 border-yellow-100' },
            { label: 'Revenus DTC', value: `${(stats.revenusDTC || 0).toLocaleString()} FCFA`, icon: '📈', color: 'bg-purple-50 border-purple-100' },
          ].map(s => (
            <div key={s.label} className={`${s.color} border rounded-2xl p-5`}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <p className="text-xl font-black text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
