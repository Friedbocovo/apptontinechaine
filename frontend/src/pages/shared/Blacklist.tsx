import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePayment } from '../../hooks/usePayment';
import Button from '../../components/ui/Button';
import Card, { CardBody } from '../../components/ui/Card';
import { formatCFA } from '../../utils/formatCFA';

const Blacklist: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { rembourserDette, loading, error } = usePayment();

  if (!user?.blacklist.estBlackliste) {
    navigate('/profil');
    return null;
  }

  const dette = user.blacklist.detteTotal - user.blacklist.detteRemboursee;

  const handleRembourser = async () => {
    try {
      await rembourserDette(dette);
      await refreshUser();
      navigate('/profil');
    } catch {}
  };

  return (
    <div className="min-h-screen bg-cream p-6">
      <div className="max-w-sm mx-auto space-y-6">
        <div className="text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="text-2xl font-bold text-danger">Compte blacklisté</h1>
          <p className="text-gray-500 mt-2">{user.blacklist.raison || 'Retards de paiement répétés'}</p>
        </div>
        <Card>
          <CardBody className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Dette totale</span>
              <span className="font-bold text-danger">{formatCFA(user.blacklist.detteTotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Déjà remboursé</span>
              <span className="font-medium text-green-600">{formatCFA(user.blacklist.detteRemboursee)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between">
              <span className="font-semibold text-gray-900">Reste à payer</span>
              <span className="font-black text-danger text-lg">{formatCFA(dette)}</span>
            </div>
          </CardBody>
        </Card>
        <p className="text-sm text-gray-500 text-center">
          Remboursez votre dette pour réactiver votre compte et rejoindre de nouvelles tontines.
        </p>
        {error && <p className="text-sm text-danger text-center">{error}</p>}
        <Button fullWidth size="lg" variant="danger" loading={loading} onClick={handleRembourser}>
          Rembourser {formatCFA(dette)}
        </Button>
      </div>
    </div>
  );
};
export default Blacklist;
