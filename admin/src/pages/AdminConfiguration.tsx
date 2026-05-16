import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const AdminConfiguration: React.FC = () => {
  const [numero, setNumero] = useState('');
  const [frais, setFrais] = useState({ fraisCreation: '500', fraisDtc: '1', fraisOrga: '1' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    Promise.all([api.get('/config/numero-officiel'), api.get('/config/frais')]).then(([n, f]) => {
      setNumero(n.data.numeroOfficiel || '');
      setFrais(prev => ({ ...prev, ...f.data }));
    });
  }, []);

  const saveNumero = async () => {
    setLoading(true);
    try { await api.put('/config/numero-officiel', { numero }); setMsg('Numéro mis à jour'); }
    catch { setMsg('Erreur'); }
    finally { setLoading(false); setTimeout(() => setMsg(''), 3000); }
  };

  const saveFrais = async () => {
    setLoading(true);
    try { await api.put('/config/frais', frais); setMsg('Frais mis à jour'); }
    catch { setMsg('Erreur'); }
    finally { setLoading(false); setTimeout(() => setMsg(''), 3000); }
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Configuration</h1>
      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm">{msg}</div>}
      <div className="max-w-2xl space-y-4">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-4">Numéro officiel SMS</h2>
          <div className="flex gap-3">
            <input value={numero} onChange={e => setNumero(e.target.value)} placeholder="+229 XX XX XX XX"
              className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
            <button onClick={saveNumero} disabled={loading}
              className="px-4 py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
              Enregistrer
            </button>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-4">Frais plateforme</h2>
          <div className="space-y-3">
            {[
              { key: 'fraisCreation', label: 'Frais création tontine (FCFA)', placeholder: '500' },
              { key: 'fraisDtc', label: 'Commission DTC (%)', placeholder: '1' },
              { key: 'fraisOrga', label: 'Commission Organisateur (%)', placeholder: '1' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm text-gray-600 mb-1">{f.label}</label>
                <input type="number" value={(frais as any)[f.key]} placeholder={f.placeholder}
                  onChange={e => setFrais(prev => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary text-sm" />
              </div>
            ))}
            <button onClick={saveFrais} disabled={loading}
              className="w-full py-2.5 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-50 mt-2">
              Enregistrer les frais
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
export default AdminConfiguration;
