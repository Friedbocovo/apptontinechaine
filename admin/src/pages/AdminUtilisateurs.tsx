import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const AdminUtilisateurs: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = (p = 1) => {
    setLoading(true);
    api.get(`/admin/utilisateurs?page=${p}`).then(r => {
      setUsers(r.data.users || []);
      setTotal(r.data.total || 0);
      setPage(p);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const statutColor: Record<string, string> = {
    actif: 'text-green-600 bg-green-50',
    inactif: 'text-gray-600 bg-gray-50',
    suspendu: 'text-yellow-600 bg-yellow-50',
    blackliste: 'text-red-600 bg-red-50',
  };

  const kycColor: Record<string, string> = {
    valide: 'bg-green-100 text-green-700',
    en_attente: 'bg-yellow-100 text-yellow-700',
    rejete: 'bg-red-100 text-red-700',
    non_soumis: 'bg-gray-100 text-gray-600',
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Utilisateurs ({total})</h1>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-3 lg:hidden">
            {users.map(u => (
              <div key={u.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{u.prenom} {u.nom}</p>
                    <p className="text-sm text-gray-500">{u.telephone}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statutColor[u.statut] || 'bg-gray-100 text-gray-600'}`}>
                    {u.statut}
                  </span>
                </div>
                <div className="flex gap-2 text-xs flex-wrap">
                  <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">{u.role}</span>
                  <span className={`px-2 py-0.5 rounded-full font-medium ${kycColor[u.kyc?.statut] || 'bg-gray-100 text-gray-600'}`}>
                    KYC: {u.kyc?.statut}
                  </span>
                  <span className="bg-gray-50 text-gray-600 px-2 py-0.5 rounded-full">{u.scoreFiabilite}/100</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Nom', 'Téléphone', 'Rôle', 'KYC', 'Statut', 'Score'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{u.prenom} {u.nom}</td>
                    <td className="px-4 py-3 text-gray-500">{u.telephone}</td>
                    <td className="px-4 py-3 capitalize text-gray-600">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${kycColor[u.kyc?.statut] || 'bg-gray-100 text-gray-600'}`}>
                        {u.kyc?.statut}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statutColor[u.statut] || 'bg-gray-100 text-gray-600'}`}>
                        {u.statut}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.scoreFiabilite}/100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-gray-500">{total} utilisateurs</p>
            <div className="flex gap-2">
              <button onClick={() => load(page - 1)} disabled={page === 1}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-50">← Préc</button>
              <span className="px-3 py-1.5 text-sm">Page {page}</span>
              <button onClick={() => load(page + 1)} disabled={users.length < 20}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-50">Suiv →</button>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};
export default AdminUtilisateurs;
