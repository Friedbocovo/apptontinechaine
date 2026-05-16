import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../../components/ui/Button';

const InscriptionPin: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const data = JSON.parse(sessionStorage.getItem('inscription_data') || '{}');
  const role = data.role || 'membre';
  const steps = role === 'organisateur' ? 5 : 4;

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    if (step === 'create') {
      setPin(val);
      if (val.length === 6) setTimeout(() => { setStep('confirm'); setError(''); }, 300);
    } else {
      setConfirm(val);
      if (val.length === 6) handleConfirm(val);
    }
  };

  const handleConfirm = async (val: string) => {
    if (val !== pin) {
      setError('Les codes ne correspondent pas');
      setPin('');
      setConfirm('');
      setStep('create');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register({ ...data, pin });
      navigate('/inscription/kyc');
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'inscription');
      setPin('');
      setConfirm('');
      setStep('create');
    } finally {
      setLoading(false);
    }
  };

  const current = step === 'create' ? pin : confirm;

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Colonne gauche — desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col items-center justify-center p-12 text-white">
        <img src="/images/logo.png" alt="TontineChain" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
        <h2 className="text-3xl font-bold mb-3">Sécurisez votre compte</h2>
        <p className="text-white/70 text-center max-w-xs">Votre PIN est chiffré et ne sera jamais partagé.</p>
      </div>

      {/* Colonne droite / mobile */}
      <div className="flex-1 flex flex-col p-6 lg:items-center lg:justify-center">
        <button
          type="button"
          onClick={() => step === 'confirm' ? (setStep('create'), setConfirm('')) : navigate(-1)}
          className="text-gray-500 mb-6 self-start lg:hidden"
        >
          ← Retour
        </button>
        <div className="w-full max-w-sm lg:max-w-md">
          <div className="mb-8">
            <div className="flex gap-1 mb-4">
              {Array.from({ length: steps }, (_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i <= 2 ? 'bg-primary' : 'bg-gray-200'}`} />
              ))}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">
              {step === 'create' ? 'Créez votre code PIN' : 'Confirmez votre code PIN'}
            </h1>
            <p className="text-gray-500 mt-1">Étape 3 sur {steps}</p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {step === 'create' ? 'Choisissez un PIN à 6 chiffres' : 'Répétez votre PIN'}
              </label>
              <input
                key={step}
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={current}
                onChange={handlePinChange}
                placeholder="••••••"
                autoFocus
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-3xl tracking-[0.5em] focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            {error && <p className="text-sm text-danger text-center">{error}</p>}

            <div className="flex items-center justify-center gap-2">
              <span className="text-lg">🔒</span>
              <span className="text-xs text-gray-500">Votre PIN ne sera jamais partagé</span>
            </div>

            {loading && <p className="text-center text-sm text-gray-400">Création du compte...</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InscriptionPin;