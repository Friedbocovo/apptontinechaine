import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePayment } from '../../../hooks/usePayment';
import { useBlockchain } from '../../../context/BlockchainContext';
import Button from '../../../components/ui/Button';
import Card, { CardBody } from '../../../components/ui/Card';
import { formatCFA } from '../../../utils/formatCFA';

const Payer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { simulerPaiementMTN, simulerPaiementMoov, loading, error } = usePayment(id);
  const { connected, connect } = useBlockchain();
  const [recu, setRecu] = useState<any>(null);
  const montant = 5000; // TODO: charger depuis la tontine

  const handlePay = async (methode: 'mtn' | 'moov') => {
    try {
      const result = methode === 'mtn'
        ? await simulerPaiementMTN(id!, montant)
        : await simulerPaiementMoov(id!, montant);
      setRecu(result);
    } catch {}
  };

  if (recu) return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-6">
      <Card className="max-w-sm w-full">
        <CardBody className="text-center space-y-4">
          <div className="text-6xl">✅</div>
          <h1 className="text-xl font-bold text-gray-900">Paiement confirmé !</h1>
          <p className="text-gray-500">Votre cotisation a été enregistrée</p>
          {recu.txHashBlockchain && (
            <p className="text-xs text-gray-400 font-mono break-all">
              Tx: {recu.txHashBlockchain}
            </p>
          )}
          <Button fullWidth onClick={() => navigate(`/membre/tontine/${id}`)}>
            Retour à la tontine
          </Button>
        </CardBody>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream p-6">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6">← Retour</button>
      <div className="max-w-sm mx-auto space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Payer ma cotisation</h1>
        <p className="text-3xl font-black text-primary">{formatCFA(montant)}</p>

        {!connected && (
          <Card className="border-primary/20 bg-primary/5">
            <CardBody>
              <p className="text-sm text-gray-600 mb-3">Connectez MetaMask pour enregistrer sur la blockchain</p>
              <Button variant="outline" size="sm" onClick={connect}>Connecter MetaMask</Button>
            </CardBody>
          </Card>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="space-y-3">
          <Button fullWidth size="lg" loading={loading} onClick={() => handlePay('mtn')}
            className="bg-yellow-500 hover:bg-yellow-600 text-white">
            💛 Simuler MTN MoMo
          </Button>
          <Button fullWidth size="lg" loading={loading} onClick={() => handlePay('moov')}
            className="bg-blue-600 hover:bg-blue-700 text-white">
            💙 Simuler Moov Money
          </Button>
        </div>

        <p className="text-xs text-gray-400 text-center">
          Mode simulation — aucun vrai paiement effectué
        </p>
      </div>
    </div>
  );
};

export default Payer;
