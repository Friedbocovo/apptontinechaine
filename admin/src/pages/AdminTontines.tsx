import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const AdminTontines: React.FC = () => {
  const [tontines, setTontines] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = (p = 1) => {
    setLoading(true);
    api.get(`/admin/tontines?page=${p}`).then(r => {
      setTontines(r.data.tontines || []);
      setTotal(r.data.total || 0);
      setPage(p);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const statutColor: Record<string, string> = {
    actif: 'bg-green-100 text-green-700',
    en_attente: 'bg-yellow-100 text-yellow-700',
    termine: 'bg-gray-100 text-gray-600',
    dissous: 'bg-red-100 text-red-700',
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Tontines ({total})</h1>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="space-y-3 lg:hidden">
            {tontines.map(t => (
              <div key={t._id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-semibold text-gray-900">{t.nom}</p>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statutColor[t.statut] || 'bg-gray-100 text-gray-600'}`}>
                    {t.statut}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{t.membres?.length || 0}/{t.nombreMaxMembres} membres · {t.montantCotisation?.toLocaleString()} FCFA</p>
                <p className="text-xs text-gray-400 mt-1 capitalize">{t.frequence} · Tour {t.tourActuel}</p>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Nom', 'Membres', 'Cotisation', 'Fréquence', 'Statut', 'Tour', 'Créée le'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {tontines.map(t => (
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{t.nom}</td>
                    <td className="px-4 py-3 text-gray-600">{t.membres?.length || 0}/{t.nombreMaxMembres}</td>
                    <td className="px-4 py-3 text-gray-600">{t.montantCotisation?.toLocaleString()} FCFA</td>
                    <td className="px-4 py-3 capitalize text-gray-600">{t.frequence}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statutColor[t.statut] || 'bg-gray-100 text-gray-600'}`}>
                        {t.statut}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{t.tourActuel}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{new Date(t.createdAt).toLocaleDateString('fr-FR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-gray-500">{total} tontines</p>
            <div className="flex gap-2">
              <button onClick={() => load(page - 1)} disabled={page === 1}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-50">← Préc</button>
              <span className="px-3 py-1.5 text-sm">Page {page}</span>
              <button onClick={() => load(page + 1)} disabled={tontines.length < 20}
                className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-50">Suiv →</button>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};
export default AdminTontines;
