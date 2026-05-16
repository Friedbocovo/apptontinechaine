import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import Card, { CardBody } from '../../../components/ui/Card';
import { formatCFA } from '../../../utils/formatCFA';
import Spinner from '../../../components/ui/Spinner';

const Revenus: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tontine, setTontine] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/tontines/${id}`).then(r => setTontine(r.data)).finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto space-y-4">
        <h1 className="text-xl font-bold text-gray-900">Revenus & Commissions</h1>
        {loading ? <Spinner /> : (
          <>
            <Card>
              <CardBody className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Commission organisateur</span>
                  <span className="font-bold text-primary">{formatCFA(tontine?.totalCommissionOrga || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Commission plateforme (DTC)</span>
                  <span className="font-medium text-gray-600">{formatCFA(tontine?.totalCommissionDTC || 0)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="font-semibold text-gray-900">Total généré</span>
                  <span className="font-black text-gray-900">{formatCFA((tontine?.totalCommissionOrga || 0) + (tontine?.totalCommissionDTC || 0))}</span>
                </div>
              </CardBody>
            </Card>
            <p className="text-xs text-gray-400 text-center">
              1% de chaque libération hebdomadaire · 55% du revenu 1 jour mensuel
            </p>
          </>
        )}
      </div>
    </div>
  );
};
export default Revenus;
