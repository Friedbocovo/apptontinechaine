import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCFA } from '../../utils/formatCFA';
import { formatDate, countdown } from '../../utils/formatDate';
import Card, { CardBody } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import FAB from '../../components/layout/FAB';
import BottomNav from '../../components/layout/BottomNav';
import Sidebar from '../../components/layout/Sidebar';
import Spinner from '../../components/ui/Spinner';

const navItems = [
  { to: '/organisateur', label: 'Dashboard', icon: '🏠' },
  { to: '/organisateur/tontines', label: 'Tontines', icon: '💰' },
  { to: '/organisateur/notifications', label: 'Notifications', icon: '🔔' },
  { to: '/profil', label: 'Profil', icon: '👤' },
];

const OrganisateurDashboard: React.FC = () => {
  const { user } = useAuth();
  const [tontines, setTontines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tontines').then(r => setTontines(r.data)).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: tontines.length,
    actives: tontines.filter(t => t.statut === 'actif').length,
    membres: tontines.reduce((acc, t) => acc + (t.membres?.length || 0), 0),
    cagnotte: tontines.reduce((acc, t) => acc + (t.cagnotteActuelle || 0), 0),
  };

  const kycOk = user?.kyc?.statut === 'valide';
  const peutCreer = kycOk;

  return (
    <div className="flex min-h-screen bg-cream">
      <Sidebar items={navItems} user={user || undefined} />
      <main className="flex-1 pb-20 md:pb-0">
        <div className="max-w-5xl mx-auto p-4 lg:p-6 space-y-4">
          <div className="pt-2">
            <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.prenom} 👋</h1>
            <p className="text-gray-500 text-sm">Tableau de bord organisateur</p>
          </div>

          {/* Bannière KYC uniquement */}
          {!kycOk && user?.kyc?.statut === 'en_attente' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex gap-3">
              <span className="text-xl">⏳</span>
              <div>
                <p className="font-semibold text-yellow-800 text-sm">Identité en cours de vérification</p>
                <p className="text-yellow-700 text-xs mt-0.5">Vous ne pouvez pas encore créer de tontine.</p>
              </div>
            </div>
          )}
          {!kycOk && user?.kyc?.statut === 'rejete' && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3 items-start">
              <span className="text-xl">❌</span>
              <div className="flex-1">
                <p className="font-semibold text-red-800 text-sm">Vérification d'identité rejetée</p>
                <button onClick={() => window.location.href='/inscription/kyc'} className="mt-1 text-xs text-red-700 underline font-medium">
                  Vérifier mon identité à nouveau
                </button>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Tontines', value: stats.total, icon: '📊' },
              { label: 'Actives', value: stats.actives, icon: '✅' },
              { label: 'Membres', value: stats.membres, icon: '👥' },
              { label: 'Cagnotte', value: formatCFA(stats.cagnotte), icon: '💰' },
            ].map(s => (
              <Card key={s.label}>
                <CardBody className="flex items-center gap-3">
                  <span className="text-2xl">{s.icon}</span>
                  <div>
                    <p className="text-xs text-gray-500">{s.label}</p>
                    <p className="text-lg font-bold text-gray-900">{s.value}</p>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>

          {/* Tontines */}
          <div>
            <h2 className="font-semibold text-gray-900 mb-3">Mes tontines</h2>
            {loading ? <Spinner /> : tontines.length === 0 ? (
              <Card><CardBody className="text-center py-8 text-gray-500">
                <p className="text-4xl mb-2">🤝</p>
                <p>Aucune tontine. Créez-en une !</p>
              </CardBody></Card>
            ) : tontines.map(t => (
              <Link key={t._id} to={`/organisateur/tontine/${t._id}`}>
                <Card className="mb-3 hover:shadow-md transition-shadow">
                  <CardBody>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">{t.nom}</h3>
                        <p className="text-sm text-gray-500">{t.membres?.length || 0} membres · {formatCFA(t.montantCotisation)}</p>
                        {t.prochaineLiberationDate && (
                          <p className="text-xs text-primary mt-1">⏰ {countdown(t.prochaineLiberationDate)}</p>
                        )}
                      </div>
                      <Badge variant={t.statut === 'actif' ? 'success' : t.statut === 'en_attente' ? 'warning' : 'default'}>
                        {t.statut}
                      </Badge>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            ))}
          </div>
        </div>
        <FAB
          onClick={() => peutCreer ? window.location.href = '/organisateur/creer/regles' : undefined}
          label="Créer une tontine"
          disabled={!peutCreer}
          title={!peutCreer ? 'En attente de validation' : undefined}
        />
        <BottomNav items={navItems} />
      </main>
    </div>
  );
};

export default OrganisateurDashboard;
