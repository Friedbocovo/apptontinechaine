import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use(c => {
  const t = sessionStorage.getItem('adminToken');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

interface RejectModalProps {
  onConfirm: (raison: string) => void;
  onCancel: () => void;
}

const RejectModal: React.FC<RejectModalProps> = ({ onConfirm, onCancel }) => {
  const [raison, setRaison] = React.useState('');
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Raison du rejet</h3>
        <p className="text-sm text-gray-500 mb-4">Expliquez pourquoi ce KYC est rejeté. L'utilisateur recevra cette raison par SMS.</p>
        <textarea
          value={raison}
          onChange={e => setRaison(e.target.value)}
          placeholder="Ex: Document illisible, selfie flou..."
          rows={3}
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
        />
        <div className="flex gap-3 mt-4">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
            Annuler
          </button>
          <button
            onClick={() => raison.trim() && onConfirm(raison.trim())}
            disabled={!raison.trim()}
            className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50"
          >
            Confirmer le rejet
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminKYC: React.FC = () => {
  const [kycs, setKycs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/kyc/admin/liste').then(r => setKycs(r.data.users || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const valider = async (userId: string) => {
    await api.post('/kyc/admin/valider', { userId });
    setActionMsg('KYC validé avec succès');
    setSelected(null);
    load();
    setTimeout(() => setActionMsg(''), 3000);
  };

  const rejeter = async (userId: string, raison: string) => {
    await api.post('/kyc/admin/rejeter', { userId, raison });
    setRejectTarget(null);
    setActionMsg('KYC rejeté');
    setSelected(null);
    load();
    setTimeout(() => setActionMsg(''), 3000);
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Vérification KYC — Identité</h1>
      <p className="text-gray-500 text-sm mb-6">Utilisateurs ayant soumis leurs documents d'identité</p>

      {actionMsg && (
        <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm">
          {actionMsg}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : kycs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">✅</p>
          <p className="font-medium">Aucun KYC en attente</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {kycs.map(u => (
            <div key={u._id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{u.prenom || '?'} {u.nom || '?'}</p>
                  <p className="text-sm text-gray-500">{u.telephone}</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full capitalize">{u.role}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full uppercase">{u.kyc?.typeDocument || '—'}</span>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{u.kyc?.nombreTentatives} tentative(s)</span>
              </div>
              <button
                onClick={() => setSelected(u)}
                className="w-full py-2 bg-primary/10 text-primary rounded-xl text-sm font-medium hover:bg-primary/20 transition-colors"
              >
                Voir les documents
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal détail KYC */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl my-4">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selected.prenom || '?'} {selected.nom || '?'}</h2>
                <p className="text-sm text-gray-500">{selected.telephone} · {selected.role}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Type document', value: selected.kyc?.typeDocument || '—' },
                  { label: 'Ville', value: selected.ville || '—' },
                  { label: 'Tentatives', value: selected.kyc?.nombreTentatives },
                  { label: 'Soumis le', value: selected.createdAt ? new Date(selected.createdAt).toLocaleDateString('fr-FR') : '—' },
                ].map(item => (
                  <div key={item.label} className="bg-gray-50 rounded-xl p-3">
                    <p className="text-gray-500 text-xs">{item.label}</p>
                    <p className="font-medium text-gray-900 capitalize mt-0.5">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Document d'identité</p>
                  {selected.kyc?.documentUrl ? (
                    <a href={selected.kyc.documentUrl} target="_blank" rel="noopener noreferrer"
                      className="block border-2 border-dashed border-primary/30 rounded-xl p-4 text-center hover:border-primary transition-colors">
                      <p className="text-3xl mb-1">📄</p>
                      <p className="text-sm text-primary font-medium">Ouvrir le document</p>
                      <p className="text-xs text-gray-400 mt-1">Cliquez pour voir</p>
                    </a>
                  ) : (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center text-gray-400 text-sm">
                      Non soumis
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Selfie</p>
                  {selected.kyc?.selfieUrl ? (
                    <a href={selected.kyc.selfieUrl} target="_blank" rel="noopener noreferrer"
                      className="block border-2 border-dashed border-primary/30 rounded-xl p-4 text-center hover:border-primary transition-colors">
                      <p className="text-3xl mb-1">🤳</p>
                      <p className="text-sm text-primary font-medium">Ouvrir le selfie</p>
                      <p className="text-xs text-gray-400 mt-1">Cliquez pour voir</p>
                    </a>
                  ) : (
                    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center text-gray-400 text-sm">
                      Non soumis
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-gray-100">
              <button
                onClick={() => valider(selected._id)}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors"
              >
                ✅ Valider
              </button>
              <button
                onClick={() => setRejectTarget(selected._id)}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
              >
                ❌ Rejeter
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectTarget && (
        <RejectModal
          onConfirm={raison => rejeter(rejectTarget, raison)}
          onCancel={() => setRejectTarget(null)}
        />
      )}
    </AdminLayout>
  );
};

export default AdminKYC;
