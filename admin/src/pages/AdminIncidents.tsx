import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const AdminIncidents: React.FC = () => {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/incidents').then(r => setIncidents(Array.isArray(r.data) ? r.data : [])).finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Incidents en cours</h1>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : incidents.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">✅</p>
          <p className="font-medium">Aucun incident en cours</p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc: any) => (
            <div key={inc._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">{inc.tontineId?.nom || 'Tontine inconnue'}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Retard: <span className="text-red-600 font-medium">{inc.joursRetard} jour(s)</span>
                  </p>
                  {inc.motifRetard && <p className="text-xs text-gray-400 mt-1">Motif: {inc.motifRetard}</p>}
                </div>
                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">{inc.statut}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};
export default AdminIncidents;
