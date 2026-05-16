import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import Card, { CardBody } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Spinner from '../../../components/ui/Spinner';

const Incidents: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [paiements, setPaiements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/paiements/tontine/${id}`).then(r =>
      setPaiements(r.data.filter((p: any) => p.statut === 'en_retard' || p.motifRetard))
    ).finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-lg mx-auto">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Incidents & Retards</h1>
        {loading ? <Spinner /> : paiements.length === 0 ? (
          <Card><CardBody className="text-center py-8 text-gray-500">Aucun incident</CardBody></Card>
        ) : paiements.map(p => (
          <Card key={p._id} className="mb-3">
            <CardBody>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">Tour #{p.tourNumero + 1}</p>
                  <p className="text-sm text-gray-500">{p.joursRetard} jour(s) de retard</p>
                  {p.motifRetard && <p className="text-xs text-gray-400 mt-1">{p.motifRetard}</p>}
                </div>
                <Badge variant="danger">{p.statut}</Badge>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
};
export default Incidents;
