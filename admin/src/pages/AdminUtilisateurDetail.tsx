import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = 'Bearer ' + t;
  return c;
});

const AdminUtilisateurDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/utilisateurs/' + id).then(r => setUser(r.data)).finally(() => setLoading(false));
  }, [id]);

  const action = async (act: string) => {
    if (act === 'suspendre') await api.put('/admin/utilisateurs/' + id + '/suspendre');
    else if (act === 'activer') await api.put('/admin/utilisateurs/' + id + '/activer');
    else if (act === 'blacklister') {
      const raison = prompt('Raison :');
      if (raison) await api.put('/admin/utilisateurs/' + id + '/blacklister', { raison });
    }
    setMsg('Action effectuee');
    api.get('/admin/utilisateurs/' + id).then(r => setUser(r.data));
  };

  if (loading) return React.createElement('div', { className: 'p-6' }, 'Chargement...');
  if (!user) return React.createElement('div', { className: 'p-6' }, 'Non trouve');

  return (
    <div className="p-6 max-w-3xl">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6">back Retour</button>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{user.prenom} {user.nom}</h1>
          <p className="text-gray-500">{user.telephone}</p>
          <p className="text-gray-400 text-sm">{user.email || 'Pas d email'}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 capitalize">
          {user.statut}
        </span>
      </div>
      {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm">{msg}</div>}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Informations</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            { label: 'Role', value: user.role },
            { label: 'Ville', value: user.ville },
            { label: 'Score fiabilite', value: user.scoreFiabilite + '/100' },
            { label: 'KYC', value: user.kyc?.statut },
            { label: 'Wallet', value: user.walletAddress ? user.walletAddress.slice(0,10) + '...' : 'Non connecte' },
            { label: 'Blackliste', value: user.blacklist?.estBlackliste ? 'Oui' : 'Non' },
          ].map(item => (
            <div key={item.label}>
              <p className="text-gray-500">{item.label}</p>
              <p className="font-medium text-gray-900 capitalize">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
      {user.tontines?.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
          <h2 className="font-semibold text-gray-900 mb-3">Tontines ({user.tontines.length})</h2>
          {user.tontines.map((t: any) => (
            <div key={t._id} className="flex justify-between py-2 border-b border-gray-50 last:border-0 text-sm">
              <span className="text-gray-900">{t.nom}</span>
              <span className="text-gray-500 capitalize">{t.statut}</span>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-3">
        {user.statut !== 'actif' && (
          <button onClick={() => action('activer')} className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600">
            Activer
          </button>
        )}
        {user.statut === 'actif' && (
          <button onClick={() => action('suspendre')} className="flex-1 py-3 bg-yellow-500 text-white rounded-xl font-medium hover:bg-yellow-600">
            Suspendre
          </button>
        )}
        {!user.blacklist?.estBlackliste && (
          <button onClick={() => action('blacklister')} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600">
            Blacklister
          </button>
        )}
      </div>
    </div>
  );
};

export default AdminUtilisateurDetail;
