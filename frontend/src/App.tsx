import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BlockchainProvider } from './context/BlockchainContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Spinner from './components/ui/Spinner';

// Lazy loading pour code splitting
const SplashScreen = lazy(() => import('./pages/auth/SplashScreen'));
const Onboarding = lazy(() => import('./pages/auth/Onboarding'));
const ChoixRole = lazy(() => import('./pages/auth/ChoixRole'));
const Connexion = lazy(() => import('./pages/auth/Connexion'));
const PinOublie = lazy(() => import('./pages/auth/PinOublie'));
const InscriptionIdentite = lazy(() => import('./pages/auth/inscription/InscriptionIdentite'));
const InscriptionVerification = lazy(() => import('./pages/auth/inscription/InscriptionVerification'));
const InscriptionPin = lazy(() => import('./pages/auth/inscription/InscriptionPin'));
const InscriptionKYC = lazy(() => import('./pages/auth/inscription/InscriptionKYC'));
const InscriptionEntreprise = lazy(() => import('./pages/auth/inscription/InscriptionEntreprise'));
const InscriptionAttente = lazy(() => import('./pages/auth/inscription/InscriptionAttente'));
const MembreDashboard = lazy(() => import('./pages/membre/Dashboard'));
const Rejoindre = lazy(() => import('./pages/membre/Rejoindre'));
const OrganisateurDashboard = lazy(() => import('./pages/organisateur/Dashboard'));
const Profil = lazy(() => import('./pages/profil/Profil'));
const SuiviTour = lazy(() => import('./pages/membre/tontine/SuiviTour'));
const Payer = lazy(() => import('./pages/membre/tontine/Payer'));
const HistoriquePaiements = lazy(() => import('./pages/membre/tontine/HistoriquePaiements'));
const ProchainTour = lazy(() => import('./pages/membre/tontine/ProchainTour'));
const MotifRetard = lazy(() => import('./pages/membre/tontine/MotifRetard'));
const GestionTontine = lazy(() => import('./pages/organisateur/tontine/GestionTontine'));
const CreerRegles = lazy(() => import('./pages/organisateur/creer/CreerRegles'));
const CreerPenalites = lazy(() => import('./pages/organisateur/creer/CreerPenalites'));
const CreerMembres = lazy(() => import('./pages/organisateur/creer/CreerMembres'));
const CreerOrdre = lazy(() => import('./pages/organisateur/creer/CreerOrdre'));
const CreerAutorites = lazy(() => import('./pages/organisateur/creer/CreerAutorites'));
const CreerConfirmation = lazy(() => import('./pages/organisateur/creer/CreerConfirmation'));
const ModifierPhoto = lazy(() => import('./pages/profil/ModifierPhoto'));
const Blacklist = lazy(() => import('./pages/shared/Blacklist'));
const Notifications = lazy(() => import('./pages/shared/Notifications'));
const OrganisateurTontines = lazy(() => import('./pages/organisateur/Tontines'));

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center bg-cream">
    <Spinner size="lg" />
  </div>
);

const App: React.FC = () => (
  <AuthProvider>
    <BlockchainProvider>
      <Suspense fallback={<Loading />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<SplashScreen />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/choix-role" element={<ChoixRole />} />
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/pin-oublie" element={<PinOublie />} />
            <Route path="/inscription/identite" element={<InscriptionIdentite />} />
            <Route path="/inscription/verification" element={<InscriptionVerification />} />
            <Route path="/inscription/pin" element={<InscriptionPin />} />
            <Route path="/inscription/kyc" element={<InscriptionKYC />} />
            <Route path="/inscription/entreprise" element={<InscriptionEntreprise />} />
            <Route path="/inscription/attente" element={<InscriptionAttente />} />

            {/* Membre */}
            <Route path="/membre" element={
              <ProtectedRoute roles={['membre']} requireKyc>
                <MembreDashboard />
              </ProtectedRoute>
            } />
            <Route path="/membre/rejoindre" element={
              <ProtectedRoute roles={['membre']} requireKyc>
                <Rejoindre />
              </ProtectedRoute>
            } />

            {/* Organisateur */}
            <Route path="/organisateur" element={
              <ProtectedRoute roles={['organisateur']} requireKyc>
                <OrganisateurDashboard />
              </ProtectedRoute>
            } />

            {/* Shared */}
            <Route path="/profil" element={
              <ProtectedRoute>
                <Profil />
              </ProtectedRoute>
            } />


            <Route path="/membre/tontine/:id" element={<ProtectedRoute roles={['membre']} requireKyc><SuiviTour /></ProtectedRoute>} />
            <Route path="/membre/tontine/:id/payer" element={<ProtectedRoute roles={['membre']} requireKyc><Payer /></ProtectedRoute>} />
            <Route path="/membre/tontine/:id/historique" element={<ProtectedRoute roles={['membre']} requireKyc><HistoriquePaiements /></ProtectedRoute>} />
            <Route path="/membre/tontine/:id/prochain" element={<ProtectedRoute roles={['membre']} requireKyc><ProchainTour /></ProtectedRoute>} />
            <Route path="/membre/paiement/:id/motif" element={<ProtectedRoute roles={['membre']} requireKyc><MotifRetard /></ProtectedRoute>} />
            <Route path="/organisateur/tontine/:id" element={<ProtectedRoute roles={['organisateur']} requireKyc><GestionTontine /></ProtectedRoute>} />
            <Route path="/organisateur/creer/regles" element={<ProtectedRoute roles={['organisateur']} requireKyc><CreerRegles /></ProtectedRoute>} />
            <Route path="/organisateur/creer/penalites" element={<ProtectedRoute roles={['organisateur']} requireKyc><CreerPenalites /></ProtectedRoute>} />
            <Route path="/organisateur/creer/membres" element={<ProtectedRoute roles={['organisateur']} requireKyc><CreerMembres /></ProtectedRoute>} />
            <Route path="/organisateur/creer/ordre" element={<ProtectedRoute roles={['organisateur']} requireKyc><CreerOrdre /></ProtectedRoute>} />
            <Route path="/organisateur/creer/autorites" element={<ProtectedRoute roles={['organisateur']} requireKyc><CreerAutorites /></ProtectedRoute>} />
            <Route path="/organisateur/creer/confirmation" element={<ProtectedRoute roles={['organisateur']} requireKyc><CreerConfirmation /></ProtectedRoute>} />
            <Route path="/profil/photo" element={<ProtectedRoute><ModifierPhoto /></ProtectedRoute>} />
            <Route path="/blacklist" element={<ProtectedRoute><Blacklist /></ProtectedRoute>} />
            {/* Notifications */}
            <Route path="/membre/notifications" element={<ProtectedRoute roles={['membre']}><Notifications /></ProtectedRoute>} />
            <Route path="/organisateur/notifications" element={<ProtectedRoute roles={['organisateur']}><Notifications /></ProtectedRoute>} />
            {/* Tontines organisateur */}
            <Route path="/organisateur/tontines" element={<ProtectedRoute roles={['organisateur']} requireKyc><OrganisateurTontines /></ProtectedRoute>} />
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
    </BlockchainProvider>
  </AuthProvider>
);

export default App;
