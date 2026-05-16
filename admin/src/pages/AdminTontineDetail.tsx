import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = 'Bearer ' + t;
  return c;
});

const AdminTontineDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tontine, setTontine] = useState<any>(null);
  const [paiements, setPaiements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/tontines').then(r => {
        const t = (r.data.tontines || []).find((t: any) => t._id === id);
        setTontine(t);
      }),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-6">Chargement...</div>;
  if (!tontine) return <div className="p-6">Tontine non trouvee</div>;

  const statutColor: Record<string, string> = {
    actif: 'bg-green-100 text-green-700',
    en_attente: 'bg-yellow-100 text-yellow-700',
    termine: 'bg-gray-100 text-gray-600',
    dissous: 'bg-red-100 text-red-700',
  };

  return (
    <div className="p-6 max-w-4xl">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6">back Retour</button>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{tontine.nom}</h1>
          <p className="text-gray-500">Code: {tontine.codeInvitation}</p>
        </div>
        <span className={'px-3 py-1 rounded-full text-sm font-medium ' + (statutColor[tontine.statut] || 'bg-gray-100 text-gray-600')}>
          {tontine.statut}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Cotisation', value: (tontine.montantCotisation || 0).toLocaleString() + ' FCFA' },
          { label: 'Frequence', value: tontine.frequence },
          { label: 'Membres', value: (tontine.membres?.length || 0) + '/' + tontine.nombreMaxMembres },
          { label: 'Tour actuel', value: tontine.tourActuel },
          { label: 'Cagnotte', value: (tontine.cagnotteActuelle || 0).toLocaleString() + ' FCFA' },
          { label: 'Commission DTC', value: (tontine.totalCommissionDTC || 0).toLocaleString() + ' FCFA' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className="text-lg font-bold text-gray-900 mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Membres ({tontine.membres?.length || 0})</h2>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              {['Nom', 'Telephone', 'Ordre', 'Statut', 'A recu', 'Penalites'].map(h => (
                <th key={h} className="px-3 py-2 text-left text-xs font-medium text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(tontine.membres || []).map((m: any, i: number) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-3 py-2 font-medium text-gray-900">{m.nom}</td>
                <td className="px-3 py-2 text-gray-500">{m.telephone}</td>
                <td className="px-3 py-2 text-gray-600">#{m.ordre + 1}</td>
                <td className="px-3 py-2">
                  <span className={'px-2 py-0.5 rounded-full text-xs ' + (m.statut === 'actif' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700')}>
                    {m.statut}
                  </span>
                </td>
                <td className="px-3 py-2">{m.aRecu ? 'Oui' : 'Non'}</td>
                <td className="px-3 py-2 text-gray-600">{m.nombrePenalites}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tontine.contractAddress && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-2">Blockchain</h2>
          <p className="text-sm text-gray-500">Contrat: <span className="font-mono text-primary">{tontine.contractAddress}</span></p>
          {tontine.txHashCreation && (
            <p className="text-sm text-gray-500 mt-1">Tx creation: <span className="font-mono text-gray-700">{tontine.txHashCreation.slice(0, 20)}...</span></p>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminTontineDetail;
