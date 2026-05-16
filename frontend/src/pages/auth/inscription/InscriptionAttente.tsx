import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { io } from 'socket.io-client';
import Button from '../../../components/ui/Button';

const InscriptionAttente: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [statut, setStatut] = useState(user?.kyc?.statut || 'en_attente');

  useEffect(() => {
    if (!user) return;
    const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
    socket.emit('join', user.id);
    socket.on('notification', async (notif: any) => {
      if (notif.type === 'kyc_valide') {
        setStatut('valide');
        await refreshUser();
        setTimeout(() => navigate(user.role === 'organisateur' ? '/organisateur' : '/membre'), 2000);
      } else if (notif.type === 'kyc_rejete') {
        setStatut('rejete');
        await refreshUser();
      }
    });
    return () => { socket.disconnect(); };
  }, [user]);

  const statusConfig = {
    en_attente: { emoji: '⏳', title: 'Vérification en cours', desc: 'Notre équipe vérifie vos documents. Cela prend généralement 24-48h.', color: 'text-yellow-600' },
    valide: { emoji: '✅', title: 'Identité vérifiée !', desc: 'Votre compte est activé. Redirection en cours...', color: 'text-green-600' },
    rejete: { emoji: '❌', title: 'Vérification rejetée', desc: 'Vos documents n\'ont pas été acceptés. Veuillez resoumettre.', color: 'text-red-600' },
  };

  const config = statusConfig[statut as keyof typeof statusConfig] || statusConfig.en_attente;

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-6">
        <div className="text-7xl">{config.emoji}</div>
        <h1 className={`text-2xl font-bold ${config.color}`}>{config.title}</h1>
        <p className="text-gray-500">{config.desc}</p>
        {statut === 'rejete' && (
          <Button onClick={() => navigate('/inscription/kyc')} fullWidth>
            Resoumettre mes documents
          </Button>
        )}
        {statut === 'en_attente' && (
          <div className="flex gap-1.5 justify-center">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 bg-primary rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InscriptionAttente;
