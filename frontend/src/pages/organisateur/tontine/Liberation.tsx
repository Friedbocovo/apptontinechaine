import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import Card, { CardBody } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import { formatCFA } from '../../../utils/formatCFA';
import { countdown } from '../../../utils/formatDate';
import Spinner from '../../../components/ui/Spinner';

const Liberation: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tontine, setTontine] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get().then(r => setTontine(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;


  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto space-y-4">
        <h1 className="text-xl font-bold text-gray-900">Libération cagnotte</h1>
        <Card className="bg-primary text-white border-0">
          <CardBody className="text-center">
            <p className="text-white/80 text-sm">Cagnotte actuelle</p>
            <p className="text-3xl font-black">{formatCFA(tontine?.cagnotteActuelle || 0)}</p>
            {tontine?.prochaineLiberationDate && (
              <p className="text-white/70 text-sm mt-2">Libération dans {countdown(tontine.prochaineLiberationDate)}</p>
            )}
          </CardBody>
        </Card>
        {prochainBenef && (
          <Card>
            <CardBody>
              <p className="text-sm text-gray-500">Prochain bénéficiaire</p>
              <p className="font-bold text-gray-900 mt-1">{prochainBenef.nom}</p>
            </CardBody>
          </Card>
        )}
        <p className="text-xs text-gray-400 text-center">
          La libération est automatique via le smart contract à la date prévue.
        </p>
      </div>
    </div>
  );
};
export default Liberation;
