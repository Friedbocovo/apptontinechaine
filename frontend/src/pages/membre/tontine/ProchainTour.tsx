import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../../services/api';
import { formatCFA } from '../../../utils/formatCFA';
import { countdown, formatDate } from '../../../utils/formatDate';
import Card, { CardBody } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Avatar from '../../../components/ui/Avatar';
import Spinner from '../../../components/ui/Spinner';

const ProchainTour: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tontine, setTontine] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/tontines/${id}`).then(r => setTontine(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!tontine) return null;

  const prochainBenef = tontine.membres?.find((m: any) => !m.aRecu && m.statut !== 'exclu');

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto space-y-4">
        <h1 className="text-xl font-bold text-gray-900">Prochain tour</h1>

        {tontine.prochaineLiberationDate && (
          <Card className="bg-gradient-to-br from-primary to-primary/80 text-white border-0">
            <CardBody className="text-center space-y-2">
              <p className="text-white/80 text-sm">Libération dans</p>
              <p className="text-4xl font-black">{countdown(tontine.prochaineLiberationDate)}</p>
              <p className="text-white/70 text-xs">{formatDate(tontine.prochaineLiberationDate)}</p>
            </CardBody>
          </Card>
        )}

        {prochainBenef && (
          <Card>
            <CardBody>
              <p className="text-sm text-gray-500 mb-3">Prochain bénéficiaire</p>
              <div className="flex items-center gap-3">
                <Avatar size="md" />
                <div>
                  <p className="font-semibold text-gray-900">{prochainBenef.nom}</p>
                  <p className="text-sm text-primary font-medium">{formatCFA(tontine.montantCotisation * tontine.membres?.length)}</p>
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        <Card>
          <CardBody className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Cotisation</span>
              <span className="font-medium">{formatCFA(tontine.montantCotisation)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Fréquence</span>
              <span className="font-medium capitalize">{tontine.frequence}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Tour actuel</span>
              <span className="font-medium">{tontine.tourActuel + 1}/{tontine.membres?.length}</span>
            </div>
          </CardBody>
        </Card>

        <Link to={`/membre/tontine/${id}/payer`}>
          <Button fullWidth size="lg">Payer ma cotisation</Button>
        </Link>
      </div>
    </div>
  );
};

export default ProchainTour;
