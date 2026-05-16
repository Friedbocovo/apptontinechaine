import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Connexion: React.FC = () => {
  const [telephone, setTelephone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const doLogin = async (pinVal: string) => {
    if (!telephone) { setError('Entrez votre numéro de téléphone'); setPin(''); return; }
    setLoading(true);
    setError('');
    try {
      const fullPhone = '+229' + telephone.replace(/\D/g, '');
      await login(fullPhone, pinVal);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Identifiants incorrects');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPin(val);
    if (val.length === 6) doLogin(val);
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Colonne gauche — desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col items-center justify-center p-12 text-white">
        <img src="/images/logo.png" alt="TontineChain" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
        <h2 className="text-3xl font-bold mb-3">TontineChain</h2>
        <p className="text-white/70 text-center max-w-xs">La tontine moderne, sécurisée par la blockchain.</p>
      </div>

      {/* Colonne droite / mobile */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <img src="/images/logo.png" alt="TontineChain" className="w-16 h-16 object-contain mx-auto mb-4 rounded-2xl lg:hidden" />
            <h1 className="text-2xl font-bold text-gray-900">Connexion</h1>
            <p className="text-gray-500 mt-1">Entrez votre numéro et PIN</p>
          </div>

          <div className="space-y-5">
            {/* Téléphone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de téléphone</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 text-gray-600 text-sm font-medium">
                  +229
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={8}
                  value={telephone}
                  onChange={e => setTelephone(e.target.value.replace(/\D/g, ''))}
                  placeholder="XX XX XX XX"
                  className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
            </div>

            {/* PIN */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code PIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={handlePinChange}
                placeholder="••••••"
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-3xl tracking-[0.5em] focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {error && <p className="text-sm text-danger text-center">{error}</p>}
            {loading && <p className="text-sm text-gray-400 text-center">Connexion...</p>}

            <div className="text-center space-y-2 pt-2">
              <Link to="/pin-oublie" className="text-sm text-primary block">PIN oublié ?</Link>
              <p className="text-sm text-gray-500">
                Pas de compte ?{' '}
                <Link to="/choix-role" className="text-primary font-medium">S'inscrire</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Connexion;
