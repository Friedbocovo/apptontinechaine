import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCFA } from '../../utils/formatCFA';
import { countdown } from '../../utils/formatDate';
import Card, { CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import BottomNav from '../../components/layout/BottomNav';
import Sidebar from '../../components/layout/Sidebar';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

const navItems = [
  { to: '/membre', label: 'Dashboard', icon: '🏠' },
  { to: '/membre/rejoindre', label: 'Rejoindre', icon: '➕' },
  { to: '/membre/notifications', label: 'Notifications', icon: '🔔' },
  { to: '/profil', label: 'Profil', icon: '👤' },
];

const MembreDashboard: React.FC = () => {
  const { user } = useAuth();
  const [tontines, setTontines] = useState<any[]>([]);
  const [paiements, setPaiements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/tontines'),
      api.get('/paiements/historique'),
    ]).then(([t, p]) => {
      setTontines(t.data);
      setPaiements(p.data.slice(0, 3));
    }).finally(() => setLoading(false));
  }, []);

  const prochainPaiement = tontines
    .filter(t => t.statut === 'actif')
    .sort((a, b) => new Date(a.prochaineLiberationDate).getTime() - new Date(b.prochaineLiberationDate).getTime())[0];

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 lg:p-6 space-y-4">
          <div className="pt-2">
            <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.prenom} 👋</h1>
            <p className="text-gray-500 text-sm">Score: {user?.scoreFiabilite}/100</p>
          </div>

          {/* Bannière KYC */}
          {user?.kyc?.statut === 'en_attente' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex gap-3">
              <span className="text-xl">⏳</span>
              <div>
                <p className="font-semibold text-yellow-800 text-sm">Vérification en cours</p>
                <p className="text-yellow-700 text-xs mt-0.5">Votre identité est en cours de vérification. Vous ne pouvez pas encore rejoindre une tontine.</p>
              </div>
            </div>
          )}
          {user?.kyc?.statut === 'rejete' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 items-start">
              <span className="text-xl">❌</span>
              <div className="flex-1">
                <p className="font-semibold text-red-800 text-sm">Vérification rejetée</p>
                <p className="text-red-700 text-xs mt-0.5">Vos documents n'ont pas été acceptés.</p>
                <button onClick={() => window.location.href='/inscription/kyc'} className="mt-2 text-xs text-red-700 underline font-medium">
                  Vérifier mon identité à nouveau
                </button>
              </div>
            </div>
          )}

          {/* Prochain paiement */}
          {prochainPaiement && (
            <Card className="bg-primary text-white border-0">
              <CardBody>
                <p className="text-white/80 text-sm">Prochain paiement</p>
                <h2 className="text-xl font-bold mt-1">{prochainPaiement.nom}</h2>
                <div className="flex justify-between items-center mt-3">
                  <div>
                    <p className="text-2xl font-black">{formatCFA(prochainPaiement.montantCotisation)}</p>
                    <p className="text-white/70 text-sm">dans {countdown(prochainPaiement.prochaineLiberationDate)}</p>
                  </div>
                  <Link to={`/membre/tontine/${prochainPaiement._id}/payer`}>
                    <Button variant="secondary" size="sm">Payer</Button>
                  </Link>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Mes tontines */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold text-gray-900">Mes tontines</h2>
              {user?.kyc?.statut === 'valide' ? (
                <Link to="/membre/rejoindre" className="text-sm text-primary">+ Rejoindre</Link>
              ) : (
                <span className="text-sm text-gray-300 cursor-not-allowed" title="En attente de validation KYC">+ Rejoindre</span>
              )}
            </div>
            {loading ? <Spinner /> : tontines.length === 0 ? (
              <Card><CardBody className="text-center py-8 text-gray-500">
                <p className="text-4xl mb-2">🤝</p>
                <p>Rejoignez votre première tontine !</p>
                <Link to="/membre/rejoindre">
                  <Button className="mt-3" size="sm">Rejoindre</Button>
                </Link>
              </CardBody></Card>
            ) : tontines.map(t => (
              <Link key={t._id} to={`/membre/tontine/${t._id}`}>
                <Card className="mb-3 hover:shadow-md transition-shadow">
                  <CardBody>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">{t.nom}</h3>
                        <p className="text-sm text-gray-500">{t.membres?.length || 0}/{t.nombreMaxMembres} membres · {formatCFA(t.montantCotisation)}</p>
                      </div>
                      <Badge variant={t.statut === 'actif' ? 'success' : 'warning'}>{t.statut}</Badge>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        </div>
        <BottomNav items={navItems} />
      </main>
    </div>
  );
};

export default MembreDashboard;
