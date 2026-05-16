import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../ui/Spinner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
  requireKyc?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles, requireKyc = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/connexion" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  if (requireKyc && user.kyc.statut !== 'valide') {
    // Laisser accéder au dashboard — les bannières s'affichent dedans
    // Bloquer seulement les actions sensibles (rejoindre/créer tontine) via les composants
    if (user.kyc.statut === 'non_soumis') {
      return <Navigate to="/inscription/kyc" replace />;
    }
    // en_attente ou rejete → accès dashboard avec bannière
  }

  if (user.blacklist.estBlackliste) {
    return <Navigate to="/blacklist" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
