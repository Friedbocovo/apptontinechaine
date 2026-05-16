import React from 'react';
import { useNavigate } from 'react-router-dom';

const ChoixRole: React.FC = () => {
  const navigate = useNavigate();

  const handleRole = (role: 'membre' | 'organisateur') => {
    sessionStorage.setItem('role', role);
    navigate('/inscription/identite');
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <img src="/images/logo.png" alt="TontineChain" className="w-12 h-12 object-contain rounded-xl" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Qui êtes-vous ?</h1>
          <p className="text-gray-500 mt-2">Choisissez votre rôle pour commencer</p>
        </div>

        <div className="space-y-4">
          <button onClick={() => handleRole('membre')}
            className="w-full bg-white border-2 border-gray-200 hover:border-primary rounded-2xl p-6 text-left transition-all group">
            <div className="text-3xl mb-3">👤</div>
            <h2 className="text-lg font-bold text-gray-900 group-hover:text-primary">Membre</h2>
            <p className="text-sm text-gray-500 mt-1">Rejoignez des tontines et cotisez avec vos proches</p>
          </button>

          <button onClick={() => handleRole('organisateur')}
            className="w-full bg-white border-2 border-gray-200 hover:border-primary rounded-2xl p-6 text-left transition-all group">
            <div className="text-3xl mb-3">🏢</div>
            <h2 className="text-lg font-bold text-gray-900 group-hover:text-primary">Organisateur</h2>
            <p className="text-sm text-gray-500 mt-1">Créez et gérez des tontines pour votre communauté</p>
          </button>
        </div>

        <button onClick={() => navigate('/connexion')} className="w-full text-center text-sm text-gray-500 mt-6 py-2">
          Déjà un compte ? <span className="text-primary font-medium">Se connecter</span>
        </button>
      </div>
    </div>
  );
};

export default ChoixRole;
