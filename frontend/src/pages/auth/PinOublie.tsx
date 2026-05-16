import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import api from '../../services/api';

type Step = 'telephone' | 'code' | 'nouveau_pin';

const PinOublie: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('telephone');
  const [telephone, setTelephone] = useState('');
  const [fullPhone, setFullPhone] = useState('');
  const [code, setCode] = useState('');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTelephone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!telephone || telephone.length < 8) { setError('Entrez un numéro valide (8 chiffres)'); return; }
    const phone = '+229' + telephone.replace(/\D/g, '');
    setFullPhone(phone);
    setLoading(true); setError('');
    try {
      await api.post('/auth/pin-oublie/envoyer-code', { telephone: phone });
      setStep('code');
    } catch (err: any) { setError(err.response?.data?.message || 'Erreur'); }
    finally { setLoading(false); }
  };

  const handleCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) { setError('Entrez le code à 6 chiffres'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/auth/pin-oublie/verifier-code', { telephone: fullPhone, code });
      setStep('nouveau_pin');
    } catch (err: any) { setError(err.response?.data?.message || 'Code incorrect'); }
    finally { setLoading(false); }
  };

  const handleNewPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 6) { setError('PIN doit avoir 6 chiffres'); return; }
    if (pin !== confirm) { setError('Les PINs ne correspondent pas'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/auth/pin-oublie/nouveau-pin', { telephone: fullPhone, code, nouveauPin: pin });
      navigate('/connexion');
    } catch (err: any) { setError(err.response?.data?.message || 'Erreur'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col p-6">
      <button
        onClick={() => step === 'telephone' ? navigate(-1) : setStep(step === 'code' ? 'telephone' : 'code')}
        className="text-gray-500 mb-6 self-start"
      >
        ← Retour
      </button>
      <div className="max-w-sm w-full mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">PIN oublié</h1>

        {step === 'telephone' && (
          <form onSubmit={handleTelephone} className="space-y-4 mt-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Votre numéro de téléphone</label>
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
                  required
                  className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={loading}>Envoyer le code</Button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleCode} className="space-y-5 mt-6">
            <p className="text-gray-500 text-sm">Code envoyé au <span className="font-semibold text-gray-900">{fullPhone}</span></p>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Code à 6 chiffres</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                autoFocus
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-3xl font-bold tracking-[0.5em] focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={loading} disabled={code.length < 6}>Vérifier</Button>
          </form>
        )}

        {step === 'nouveau_pin' && (
          <form onSubmit={handleNewPin} className="space-y-5 mt-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nouveau PIN (6 chiffres)</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                autoFocus
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-3xl tracking-[0.5em] focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirmer le PIN</label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={confirm}
                onChange={e => setConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-center text-3xl tracking-[0.5em] focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={loading}>Enregistrer le nouveau PIN</Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PinOublie;
