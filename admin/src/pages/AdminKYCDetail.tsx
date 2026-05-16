import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

const RejectModal: React.FC<{ onConfirm: (r: string) => void; onCancel: () => void }> = ({ onConfirm, onCancel }) => {
  const [raison, setRaison] = React.useState('');
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Raison du rejet</h3>
        <p className="text-sm text-gray-500 mb-4">L'utilisateur recevra cette raison par SMS.</p>
        <textarea value={raison} onChange={e => setRaison(e.target.value)}
          placeholder="Ex: Document illisible, selfie flou..." rows={3}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none" />
        <div className="flex gap-3 mt-4">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Annuler</button>
          <button onClick={() => raison.trim() && onConfirm(raison.trim())} disabled={!raison.trim()}
            className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50">
            Confirmer le rejet
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminKYCDetail: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [showReject, setShowReject] = useState(false);

  useEffect(() => {
    api.get(`/admin/utilisateurs/${userId}`).then(r => setUser(r.data)).finally(() => setLoading(false));
  }, [userId]);

  const valider = async () => {
    await api.post('/kyc/admin/valider', { userId });
    setMsg('KYC validé ✅');
    setUser((u: any) => ({ ...u, kyc: { ...u.kyc, statut: 'valide' } }));
  };

  const rejeter = async (raison: string) => {
    await api.post('/kyc/admin/rejeter', { userId, raison });
    setShowReject(false);
    setMsg('KYC rejeté ❌');
    setUser((u: any) => ({ ...u, kyc: { ...u.kyc, statut: 'rejete', raisonRejet: raison } }));
  };

  const statutColor: Record<string, string> = {
    valide: 'bg-green-100 text-green-700',
    en_attente: 'bg-yellow-100 text-yellow-700',
    rejete: 'bg-red-100 text-red-700',
    non_soumis: 'bg-gray-100 text-gray-600',
  };

  return (
    <AdminLayout>
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !user ? (
        <p>Utilisateur non trouvé</p>
      ) : (
        <div className="max-w-3xl">
          <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 flex items-center gap-1 hover:text-gray-700">
            ← Retour
          </button>

          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.prenom} {user.nom}</h1>
              <p className="text-gray-500">{user.telephone}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statutColor[user.kyc?.statut] || 'bg-gray-100 text-gray-600'}`}>
              {user.kyc?.statut}
            </span>
          </div>

          {msg && <div className="mb-4 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm">{msg}</div>}

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
            <h2 className="font-semibold text-gray-900 mb-4">Informations</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Rôle', value: user.role },
                { label: 'Statut compte', value: user.statut },
                { label: 'Ville', value: user.ville },
                { label: 'Score fiabilité', value: `${user.scoreFiabilite}/100` },
                { label: 'Type document', value: user.kyc?.typeDocument || '—' },
                { label: 'Tentatives KYC', value: user.kyc?.nombreTentatives },
              ].map(item => (
                <div key={item.label}>
                  <p className="text-gray-500 text-xs">{item.label}</p>
                  <p className="font-medium text-gray-900 capitalize mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
            <h2 className="font-semibold text-gray-900 mb-4">Documents soumis</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-2">Document d'identité</p>
                {user.kyc?.documentUrl ? (
                  <a href={user.kyc.documentUrl} target="_blank" rel="noopener noreferrer"
                    className="block border-2 border-dashed border-primary/30 rounded-xl p-6 text-center hover:border-primary transition-colors">
                    <p className="text-3xl mb-1">📄</p>
                    <p className="text-sm text-primary font-medium">Ouvrir le document</p>
                  </a>
                ) : (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-sm">Non soumis</div>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">Selfie</p>
                {user.kyc?.selfieUrl ? (
                  <a href={user.kyc.selfieUrl} target="_blank" rel="noopener noreferrer"
                    className="block border-2 border-dashed border-primary/30 rounded-xl p-6 text-center hover:border-primary transition-colors">
                    <p className="text-3xl mb-1">🤳</p>
                    <p className="text-sm text-primary font-medium">Ouvrir le selfie</p>
                  </a>
                ) : (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center text-gray-400 text-sm">Non soumis</div>
                )}
              </div>
            </div>
            {user.kyc?.raisonRejet && (
              <div className="mt-3 p-3 bg-red-50 rounded-xl">
                <p className="text-sm text-red-700"><strong>Raison rejet :</strong> {user.kyc.raisonRejet}</p>
              </div>
            )}
          </div>

          {user.kyc?.statut === 'en_attente' && (
            <div className="flex gap-3">
              <button onClick={valider}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors">
                ✅ Valider le KYC
              </button>
              <button onClick={() => setShowReject(true)}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors">
                ❌ Rejeter le KYC
              </button>
            </div>
          )}
        </div>
      )}
      {showReject && <RejectModal onConfirm={rejeter} onCancel={() => setShowReject(false)} />}
    </AdminLayout>
  );
};

export default AdminKYCDetail;
