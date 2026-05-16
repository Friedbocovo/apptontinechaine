import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';
import { formatCFA } from '../../../utils/formatCFA';
import { countdown } from '../../../utils/formatDate';
import Card, { CardBody } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';
import Spinner from '../../../components/ui/Spinner';
import Sidebar from '../../../components/layout/Sidebar';
import BottomNav from '../../../components/layout/BottomNav';

const navItems = [
  { to: '/organisateur', label: 'Dashboard', icon: '🏠' },
  { to: '/organisateur/tontines', label: 'Tontines', icon: '💰' },
  { to: '/organisateur/notifications', label: 'Notifications', icon: '🔔' },
  { to: '/profil', label: 'Profil', icon: '👤' },
];

const GestionTontine: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tontine, setTontine] = useState<any>(null);
  const [paiements, setPaiements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dissoudreModal, setDissoudreModal] = useState(false);
  const [raisonDissoudre, setRaisonDissoudre] = useState('');
  const [dissoudreLoading, setDissoudreLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/tontines/${id}`),
      api.get(`/paiements/tontine/${id}`),
    ]).then(([t, p]) => {
      setTontine(t.data);
      setPaiements(p.data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleDissoudre = async () => {
    if (!raisonDissoudre.trim()) return;
    setDissoudreLoading(true);
    try {
      await api.post(`/tontines/${id}/dissoudre`, { raison: raisonDissoudre });
      navigate('/organisateur/tontines');
    } catch (e: any) {
      alert(e.response?.data?.message || 'Erreur');
    } finally {
      setDissoudreLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(tontine?.codeInvitation || '');
  };

  if (loading) return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 flex items-center justify-center"><Spinner /></main>
    </div>
  );
  if (!tontine) return null;

  const statutBadge: Record<string, any> = {
    actif: 'success', en_attente: 'warning', termine: 'default', dissous: 'danger'
  };

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 lg:p-6 space-y-4">
          <button onClick={() => navigate(-1)} className="text-gray-500 text-sm">← Retour</button>

          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{tontine.nom}</h1>
              <p className="text-sm text-gray-500">{formatCFA(tontine.montantCotisation)} · {tontine.frequence}</p>
            </div>
            <Badge variant={statutBadge[tontine.statut]}>{tontine.statut}</Badge>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Membres', value: tontine.membres?.length || 0 },
              { label: 'Tour actuel', value: `${tontine.tourActuel}/${tontine.membres?.length || 0}` },
              { label: 'Cagnotte', value: formatCFA(tontine.cagnotteActuelle || 0) },
              { label: 'Commission', value: formatCFA(tontine.totalCommissionOrga || 0) },
            ].map(s => (
              <Card key={s.label}><CardBody className="text-center">
                <p className="text-lg font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </CardBody></Card>
            ))}
          </div>

          {tontine.prochaineLiberationDate && (
            <Card className="bg-primary/5 border-primary/20">
              <CardBody>
                <p className="text-sm text-gray-600">Prochaine libération dans</p>
                <p className="text-2xl font-black text-primary">{countdown(tontine.prochaineLiberationDate)}</p>
              </CardBody>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* État des paiements */}
            <div>
              <h2 className="font-semibold text-gray-900 mb-3">État des paiements</h2>
              <div className="space-y-2">
                {tontine.membres?.map((m: any, i: number) => (
                  <div key={i} className="bg-white rounded-xl px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar size="sm" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{m.nom || `Membre ${i+1}`}</p>
                        <p className="text-xs text-gray-500">Ordre #{(m.ordre ?? i) + 1}</p>
                      </div>
                    </div>
                    <Badge variant={
                      m.statut === 'actif' ? 'success' :
                      m.statut === 'averti' ? 'warning' :
                      m.statut === 'exclu' ? 'danger' : 'default'
                    }>{m.statut}</Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions rapides */}
            <div className="space-y-3">
              {/* Code invitation */}
              <Card>
                <CardBody>
                  <p className="text-sm text-gray-500 mb-2">Code d'invitation</p>
                  <div className="flex items-center justify-between">
                    <p className="text-2xl font-black text-primary tracking-widest">{tontine.codeInvitation}</p>
                    <button onClick={copyCode} className="text-xs text-primary border border-primary rounded-lg px-3 py-1">
                      Copier
                    </button>
                  </div>
                </CardBody>
              </Card>

              {/* Navigation sous-pages */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { to: `/organisateur/tontine/${id}/historique`, label: 'Historique', icon: '📋' },
                  { to: `/organisateur/tontine/${id}/incidents`, label: 'Incidents', icon: '⚠️' },
                  { to: `/organisateur/tontine/${id}/revenus`, label: 'Revenus', icon: '💰' },
                  { to: `/organisateur/tontine/${id}/liberation`, label: 'Libération', icon: '🔓' },
                ].map(item => (
                  <Link key={item.to} to={item.to}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardBody className="text-center py-4">
                        <p className="text-2xl mb-1">{item.icon}</p>
                        <p className="text-sm font-medium text-gray-700">{item.label}</p>
                      </CardBody>
                    </Card>
                  </Link>
                ))}
              </div>

              {/* Dissolution */}
              {(tontine.statut === 'en_attente' || tontine.statut === 'actif') && (
                <Button variant="danger" fullWidth onClick={() => setDissoudreModal(true)}>
                  Dissoudre la tontine
                </Button>
              )}
            </div>
          </div>
        </div>
        <BottomNav items={navItems} />
      </main>

      {/* Modal dissolution */}
      {dissoudreModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Dissoudre la tontine</h3>
            <p className="text-sm text-gray-500 mb-4">Tous les membres seront notifiés. Cette action est irréversible.</p>
            <textarea
              value={raisonDissoudre}
              onChange={e => setRaisonDissoudre(e.target.value)}
              placeholder="Raison de la dissolution (obligatoire)..."
              rows={3}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setDissoudreModal(false)}
                className="flex-1 py-2.5 border border-gray-300 rounded-xl text-sm text-gray-600">
                Annuler
              </button>
              <button onClick={handleDissoudre} disabled={!raisonDissoudre.trim() || dissoudreLoading}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium disabled:opacity-50">
                {dissoudreLoading ? 'En cours...' : 'Confirmer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default GestionTontine;

const GestionTontine: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tontine, setTontine] = useState<any>(null);
  const [paiements, setPaiements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/tontines/${id}`),
      api.get(`/paiements/tontine/${id}`),
    ]).then(([t, p]) => {
      setTontine(t.data);
      setPaiements(p.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!tontine) return null;

  const statutBadge: Record<string, any> = {
    actif: 'success', en_attente: 'warning', termine: 'default', dissous: 'danger'
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-lg mx-auto space-y-4">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{tontine.nom}</h1>
            <p className="text-sm text-gray-500">{formatCFA(tontine.montantCotisation)} · {tontine.frequence}</p>
          </div>
          <Badge variant={statutBadge[tontine.statut]}>{tontine.statut}</Badge>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Membres', value: tontine.membres?.length || 0 },
            { label: 'Tour', value: `${tontine.tourActuel}/${tontine.membres?.length || 0}` },
            { label: 'Cagnotte', value: formatCFA(tontine.cagnotteActuelle || 0) },
          ].map(s => (
            <Card key={s.label}><CardBody className="text-center">
              <p className="text-lg font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </CardBody></Card>
          ))}
        </div>

        {tontine.prochaineLiberationDate && (
          <Card className="bg-primary/5 border-primary/20">
            <CardBody>
              <p className="text-sm text-gray-600">Prochaine libération dans</p>
              <p className="text-2xl font-black text-primary">{countdown(tontine.prochaineLiberationDate)}</p>
            </CardBody>
          </Card>
        )}

        {/* Membres */}
        <div>
          <h2 className="font-semibold text-gray-900 mb-3">État des paiements</h2>
          {tontine.membres?.map((m: any, i: number) => {
            const paiement = paiements.find(p => p.membreId === m.userId);
            return (
              <div key={i} className="bg-white rounded-xl px-4 py-3 mb-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar size="sm" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{m.nom}</p>
                    <p className="text-xs text-gray-500">Ordre #{m.ordre + 1}</p>
                  </div>
                </div>
                <Badge variant={
                  m.statut === 'actif' ? 'success' :
                  m.statut === 'averti' ? 'warning' :
                  m.statut === 'exclu' ? 'danger' : 'default'
                }>{m.statut}</Badge>
              </div>
            );
          })}
        </div>

        {/* Code invitation */}
        <Card>
          <CardBody>
            <p className="text-sm text-gray-500 mb-1">Code d'invitation</p>
            <p className="text-2xl font-black text-primary tracking-widest">{tontine.codeInvitation}</p>
          </CardBody>
        </Card>

        {tontine.statut === 'en_attente' && (
          <Button variant="danger" fullWidth onClick={() => navigate(`/organisateur/tontine/${id}/dissoudre`)}>
            Dissoudre la tontine
          </Button>
        )}
      </div>
    </div>
  );
};
export default GestionTontine;
