import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import api from '../../../services/api';

const VILLES_BENIN = [
  'Cotonou','Porto-Novo','Parakou','Abomey-Calavi','Djougou','Bohicon','Kandi',
  'Lokossa','Ouidah','Abomey','Natitingou','Malanville','Nikki','Savalou',
  'Pobè','Aplahoué','Dassa-Zoumè','Tchaourou','Bassila','Bembèrèkè',
];

const InscriptionIdentite: React.FC = () => {
  const navigate = useNavigate();
  const role = sessionStorage.getItem('role') || 'membre';
  const steps = role === 'organisateur' ? 5 : 4;
  const [form, setForm] = useState({ prenom: '', nom: '', telephone: '', ville: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.prenom || !form.nom || !form.telephone || !form.ville) {
      setError('Tous les champs sont requis');
      return;
    }
    if (!/^\d{8}$/.test(form.telephone)) {
      setError('Le numéro doit contenir exactement 8 chiffres');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const fullPhone = '+229' + form.telephone;
      await api.post('/auth/envoyer-code', { telephone: fullPhone });
      sessionStorage.setItem('inscription_data', JSON.stringify({ ...form, telephone: fullPhone, role }));
      navigate('/inscription/verification');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de l\'envoi du code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Colonne gauche — desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col items-center justify-center p-12 text-white">
        <img src="/images/logo.png" alt="TontineChain" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
        <h2 className="text-3xl font-bold mb-3">Créez votre compte</h2>
        <p className="text-white/70 text-center max-w-xs">Rejoignez TontineChain et gérez vos tontines en toute sécurité.</p>
      </div>

      {/* Colonne droite / mobile */}
      <div className="flex-1 flex flex-col p-6 lg:items-center lg:justify-center">
        <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 self-start lg:hidden">← Retour</button>
        <div className="w-full max-w-sm lg:max-w-md">
          <div className="mb-8">
            <div className="flex gap-1 mb-4">
              {Array.from({ length: steps }, (_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i === 0 ? 'bg-primary' : 'bg-gray-200'}`} />
              ))}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Vos informations</h1>
            <p className="text-gray-500 mt-1">Étape 1 sur {steps}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="lg:grid lg:grid-cols-2 lg:gap-4 space-y-4 lg:space-y-0">
              <Input label="Prénom" name="prenom" value={form.prenom} onChange={handleChange} placeholder="Jean" required />
              <Input label="Nom" name="nom" value={form.nom} onChange={handleChange} placeholder="Dupont" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de téléphone</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 text-gray-600 text-sm font-medium">
                  +229
                </span>
                <input
                  name="telephone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={8}
                  value={form.telephone}
                  onChange={handleChange}
                  placeholder="XX XX XX XX"
                  required
                  className="flex-1 border border-gray-300 rounded-r-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ville / Quartier</label>
              <select
                name="ville"
                value={form.ville}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary text-sm bg-white"
              >
                <option value="">Sélectionnez votre ville</option>
                {VILLES_BENIN.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={loading} className="mt-6">
              Continuer
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InscriptionIdentite;
