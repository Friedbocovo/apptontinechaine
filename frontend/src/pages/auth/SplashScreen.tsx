import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SplashScreen: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate('/onboarding'), 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center gap-6">
      <div className="animate-bounce-slow">
        <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-2xl">
          <img src="/images/logo.png" alt="TontineChain" className="w-20 h-20 object-contain rounded-2xl" />
        </div>
      </div>
      <div className="text-center">
        <h1 className="text-white text-3xl font-black tracking-tight">TontineChain</h1>
        <p className="text-white/70 text-sm mt-1">La tontine sur la blockchain</p>
      </div>
      <div className="flex gap-1.5 mt-8">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 bg-white/40 rounded-full animate-pulse"
            style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
};

export default SplashScreen;
