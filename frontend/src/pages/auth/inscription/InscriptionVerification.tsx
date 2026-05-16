import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import api from '../../../services/api';

const InscriptionVerification: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [timeLeft, setTimeLeft] = useState(600);
  const data = JSON.parse(sessionStorage.getItem('inscription_data') || '{}');
  const role = data.role || 'membre';
  const steps = role === 'organisateur' ? 5 : 4;

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) { setError('Entrez le code à 6 chiffres'); return; }
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/verifier-code', { telephone: data.telephone, code });
      navigate('/inscription/pin');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Code incorrect');
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResendLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/auth/envoyer-code', { telephone: data.telephone });
      setTimeLeft(600);
      setCode('');
      setSuccess('Nouveau code envoyé par SMS');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors du renvoi');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Colonne gauche — desktop uniquement */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col items-center justify-center p-12 text-white">
        <img src="/images/logo.png" alt="TontineChain" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
        <h2 className="text-3xl font-bold mb-3">TontineChain</h2>
        <p className="text-white/70 text-center max-w-xs">Vérifiez votre numéro de téléphone pour continuer votre inscription.</p>
      </div>

      {/* Colonne droite / mobile */}
      <div className="flex-1 flex flex-col p-6 lg:items-center lg:justify-center">
        <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 self-start lg:hidden">← Retour</button>
        <div className="w-full max-w-sm lg:max-w-md">
          <div className="mb-8">
            <div className="flex gap-1 mb-4">
              {Array.from({ length: steps }, (_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i <= 1 ? 'bg-primary' : 'bg-gray-200'}`} />
              ))}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Vérification SMS</h1>
            <p className="text-gray-500 mt-1">Étape 2 sur {steps}</p>
          </div>

          <p className="text-gray-600 mb-6">
            Code envoyé au <span className="font-semibold text-gray-900">{data.telephone}</span>
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Code à 6 chiffres</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-3xl font-bold tracking-[0.5em] focus:outline-none focus:border-primary transition-colors"
                autoFocus
              />
            </div>

            {error && <p className="text-sm text-danger text-center">{error}</p>}
            {success && <p className="text-sm text-green-600 text-center">{success}</p>}

            {/* Timer + Renvoyer */}
            <div className="flex items-center justify-between text-sm">
              {timeLeft > 0 ? (
                <p className="text-gray-400">
                  Code valide : <span className="font-mono font-semibold text-gray-600">{formatTime(timeLeft)}</span>
                </p>
              ) : (
                <p className="text-gray-400">Code expiré</p>
              )}
              <button
                type="button"
                onClick={resend}
                disabled={resendLoading}
                className="text-primary font-medium disabled:opacity-50"
              >
                {resendLoading ? 'Envoi...' : 'Renvoyer le code'}
              </button>
            </div>

            <Button type="submit" fullWidth size="lg" loading={loading} disabled={code.length < 6}>
              Vérifier
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InscriptionVerification;
