import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const AdminRevenus: React.FC = () => {
  const [revenus, setRevenus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/revenus').then(r => setRevenus(r.data)).finally(() => setLoading(false));
  }, []);

  const exportCSV = () => {
    if (!revenus) return;
    const csv = `Type,Montant\nCommissions DTC,${revenus.totalDTC}\nCommissions Organisateurs,${revenus.totalOrga}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'revenus_tontinechain.csv'; a.click();
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Revenus DTC</h1>
        <button onClick={exportCSV} className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90">
          Exporter CSV
        </button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : revenus && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Commissions DTC (plateforme)</p>
            <p className="text-3xl font-black text-primary">{(revenus.totalDTC || 0).toLocaleString()} FCFA</p>
            <p className="text-xs text-gray-400 mt-2">1% sur chaque libération</p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500 mb-1">Commissions Organisateurs</p>
            <p className="text-3xl font-black text-secondary">{(revenus.totalOrga || 0).toLocaleString()} FCFA</p>
            <p className="text-xs text-gray-400 mt-2">1% sur chaque libération</p>
          </div>
          <div className="sm:col-span-2 bg-gray-50 rounded-2xl p-6 border border-gray-200">
            <p className="text-sm text-gray-500 mb-1">Total généré</p>
            <p className="text-4xl font-black text-gray-900">
              {((revenus.totalDTC || 0) + (revenus.totalOrga || 0)).toLocaleString()} FCFA
            </p>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
export default AdminRevenus;
