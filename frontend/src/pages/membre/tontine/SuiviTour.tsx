import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { formatCFA } from '../../../utils/formatCFA';
import { countdown } from '../../../utils/formatDate';
import Card, { CardBody } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Avatar from '../../../components/ui/Avatar';
import Spinner from '../../../components/ui/Spinner';

const SuiviTour: React.FC = () => {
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

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-lg mx-auto space-y-4">
        <h1 className="text-xl font-bold text-gray-900">{tontine.nom}</h1>
        <p className="text-sm text-gray-500">Tour {tontine.tourActuel + 1} sur {tontine.membres?.length}</p>

        {tontine.prochaineLiberationDate && (
          <Card className="bg-primary text-white border-0">
            <CardBody className="text-center">
              <p className="text-white/80 text-sm">Libération dans</p>
              <p className="text-3xl font-black">{countdown(tontine.prochaineLiberationDate)}</p>
            </CardBody>
          </Card>
        )}

        <div>
          <h2 className="font-semibold text-gray-900 mb-3">Qui a payé ?</h2>
          {tontine.membres?.map((m: any, i: number) => {
            const paiement = paiements.find((p: any) =>
              p.membreId === m.userId && p.tourNumero === tontine.tourActuel
            );
            const aPaye = paiement?.statut === 'complete';
            return (
              <div key={i} className="bg-white rounded-xl px-4 py-3 mb-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar size="sm" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{m.nom}</p>
                    {m.aRecu && <p className="text-xs text-primary">✓ A reçu la cagnotte</p>}
                  </div>
                </div>
                <Badge variant={aPaye ? 'success' : 'warning'}>
                  {aPaye ? 'Payé' : 'En attente'}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SuiviTour;
