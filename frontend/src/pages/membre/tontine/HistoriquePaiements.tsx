import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { formatCFA } from '../../../utils/formatCFA';
import { formatDate } from '../../../utils/formatDate';
import Card, { CardBody } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Spinner from '../../../components/ui/Spinner';

const HistoriquePaiements: React.FC = () => {
  const navigate = useNavigate();
  const [paiements, setPaiements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/paiements/historique').then(r => setPaiements(r.data)).finally(() => setLoading(false));
  }, []);

  const statutVariant: Record<string, any> = {
    complete: 'success', en_attente: 'warning', en_retard: 'danger', exclu: 'danger', partiel: 'warning'
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-lg mx-auto">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Historique des paiements</h1>
        {loading ? <Spinner /> : paiements.length === 0 ? (
          <Card><CardBody className="text-center py-8 text-gray-500">Aucun paiement</CardBody></Card>
        ) : paiements.map(p => (
          <Card key={p._id} className="mb-3">
            <CardBody>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-gray-900">{formatCFA(p.montantTotal)}</p>
                  <p className="text-xs text-gray-500 mt-1">Tour #{p.tourNumero + 1}</p>
                  {p.datePaiement && (
                    <p className="text-xs text-gray-400">{formatDate(p.datePaiement)}</p>
                  )}
                  {p.txHashBlockchain && (
                    <p className="text-xs text-primary font-mono mt-1">
                      Tx: {p.txHashBlockchain.slice(0, 10)}...
                    </p>
                  )}
                </div>
                <Badge variant={statutVariant[p.statut] || 'default'}>{p.statut}</Badge>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default HistoriquePaiements;
