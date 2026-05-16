import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminKYC = lazy(() => import('./pages/AdminKYC'));
const AdminEntreprises = lazy(() => import('./pages/AdminEntreprises'));
const AdminKYCDetail = lazy(() => import('./pages/AdminKYCDetail'));
const AdminUtilisateurs = lazy(() => import('./pages/AdminUtilisateurs'));
const AdminUtilisateurDetail = lazy(() => import('./pages/AdminUtilisateurDetail'));
const AdminTontines = lazy(() => import('./pages/AdminTontines'));
const AdminTontineDetail = lazy(() => import('./pages/AdminTontineDetail'));
const AdminIncidents = lazy(() => import('./pages/AdminIncidents'));
const AdminRevenus = lazy(() => import('./pages/AdminRevenus'));
const AdminConfiguration = lazy(() => import('./pages/AdminConfiguration'));

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const App: React.FC = () => (
  <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/dashboard" element={<AdminDashboard />} />
      <Route path="/kyc" element={<AdminKYC />} />
      <Route path="/kyc/:userId" element={<AdminKYCDetail />} />
      <Route path="/entreprises" element={<AdminEntreprises />} />
      <Route path="/utilisateurs" element={<AdminUtilisateurs />} />
      <Route path="/utilisateurs/:id" element={<AdminUtilisateurDetail />} />
      <Route path="/tontines" element={<AdminTontines />} />
      <Route path="/tontines/:id" element={<AdminTontineDetail />} />
      <Route path="/incidents" element={<AdminIncidents />} />
      <Route path="/revenus" element={<AdminRevenus />} />
      <Route path="/configuration" element={<AdminConfiguration />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </Suspense>
);

export default App;
