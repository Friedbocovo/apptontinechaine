import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import Card, { CardBody } from '../../../components/ui/Card';
import { formatDate } from '../../../utils/formatDate';
import { formatCFA } from '../../../utils/formatCFA';
import Spinner from '../../../components/ui/Spinner';

const Historique: React.FC = () => {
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
      <div className="max-w-lg mx-auto">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Historique des tours</h1>
        {loading ? <Spinner /> : (
          <div className="space-y-3">
            {tontine?.historiquesTours?.length === 0 ? (
              <Card><CardBody className="text-center py-8 text-gray-500">Aucun tour terminé</CardBody></Card>
            ) : tontine?.historiquesTours?.map((t: any, i: number) => (
              <Card key={i}>
                <CardBody>
                  <div className="flex justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Tour #{t.tourNumero + 1}</p>
                      <p className="text-sm text-gray-500">{formatDate(t.dateLiberation)}</p>
                    </div>
                    <p className="font-bold text-primary">{formatCFA(t.montantLibere)}</p>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Historique;
