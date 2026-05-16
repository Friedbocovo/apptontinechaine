import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';

const slides = [
  {
    title: 'Bienvenue sur TontineChain',
    description: 'La tontine moderne, sécurisée par la blockchain. Gérez vos cotisations en toute confiance.',
    emoji: '🤝',
    bg: 'from-primary to-primary/80',
  },
  {
    title: 'Transparent & Sécurisé',
    description: 'Chaque paiement est enregistré sur la blockchain Polygon. Aucune manipulation possible.',
    emoji: '🔐',
    bg: 'from-secondary to-secondary/80',
  },
  {
    title: 'Simple & Rapide',
    description: 'Créez ou rejoignez une tontine en quelques minutes. Payez avec MTN MoMo ou Moov Money.',
    emoji: '⚡',
    bg: 'from-teal-600 to-teal-500',
  },
];

const Onboarding: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const next = () => {
    if (current < slides.length - 1) setCurrent(c => c + 1);
    else navigate('/choix-role');
  };

  const slide = slides[current];

  return (
    <div className={`min-h-screen bg-gradient-to-br ${slide.bg} flex flex-col items-center justify-between p-8 text-white transition-all duration-500`}>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 max-w-sm">
        <div className="text-8xl">{slide.emoji}</div>
        <h1 className="text-3xl font-bold">{slide.title}</h1>
        <p className="text-white/80 text-lg leading-relaxed">{slide.description}</p>
      </div>

      {/* Dots */}
      <div className="flex gap-2 mb-8">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`rounded-full transition-all ${i === current ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/40'}`}
            aria-label={`Slide ${i + 1}`} />
        ))}
      </div>

      <div className="w-full max-w-sm space-y-3">
        <Button variant="secondary" size="lg" fullWidth onClick={next}>
          {current < slides.length - 1 ? 'Suivant' : 'Commencer'}
        </Button>
        {current < slides.length - 1 && (
          <button onClick={() => navigate('/choix-role')} className="w-full text-white/70 text-sm py-2">
            Passer
          </button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
