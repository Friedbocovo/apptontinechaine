# Tasks — TontineChain DApp

## Sprint 0 — Setup Projet

- [x] 1. Initialiser les 3 projets (backend, frontend, blockchain)
  - [x] 1.1 Créer structure backend Node.js + Express + TypeScript
  - [x] 1.2 Créer structure frontend React 18 + TailwindCSS + React Router v6
  - [x] 1.3 Créer structure frontend admin React 18 + TailwindCSS

  - [x] 1.4 Créer structure blockchain Hardhat + Solidity
  - [x] 1.5 Configurer ESLint + Prettier pour les 3 projets
  - [x] 1.6 Créer fichiers .env.example avec toutes les variables

- [x] 2. Configurer TailwindCSS avec la palette TontineChain
  - [x] 2.1 Configurer couleurs custom (#1B5E4B, #F5A623, #F5F2ED, #D94F3D)
  - [x] 2.2 Configurer fonts et spacing
  - [x] 2.3 Créer fichier globals.css avec variables CSS

## Sprint 1 — Backend Authentification

- [x] 3. Configurer MongoDB + Mongoose
  - [x] 3.1 Créer connexion MongoDB Atlas
  - [x] 3.2 Créer modèle User avec tous les champs (chiffrés + non chiffrés)
  - [x] 3.3 Créer index sur telephoneHash pour recherche rapide

- [x] 4. Implémenter utilitaires chiffrement
  - [x] 4.1 Créer fonctions encrypt/decrypt AES-256 (crypto-js)
  - [x] 4.2 Créer fonction hashPhone SHA256
  - [x] 4.3 Écrire tests unitaires pour les fonctions de chiffrement

- [x] 5. Implémenter authentification JWT
  - [x] 5.1 Créer fonction generateTokens (access 15min + refresh 7j)
  - [x] 5.2 Créer middleware verifyAccessToken
  - [x] 5.3 Créer middleware verifyRefreshToken avec rotation
  - [x] 5.4 Implémenter gestion max 5 appareils simultanés

- [x] 6. Implémenter endpoints auth
  - [x] 6.1 POST /api/auth/envoyer-code — Envoyer OTP via Africa's Talking
  - [x] 6.2 POST /api/auth/verifier-code — Vérifier OTP (10min, max 5 tentatives)
  - [x] 6.3 POST /api/auth/inscription — Créer compte avec PIN bcrypt
  - [x] 6.4 POST /api/auth/connexion — Login téléphone + PIN → JWT
  - [x] 6.5 POST /api/auth/refresh — Rotation refresh token
  - [x] 6.6 POST /api/auth/deconnexion — Révoquer refresh token
  - [x] 6.7 GET /api/auth/moi — Profil utilisateur (données déchiffrées)
  - [x] 6.8 POST /api/auth/pin-oublie/* — 3 étapes reset PIN

- [x] 7. Configurer sécurité backend
  - [x] 7.1 Setup Helmet (headers sécurité)
  - [x] 7.2 Setup CORS strict
  - [x] 7.3 Setup Morgan (logs)
  - [x] 7.4 Setup rate limiting global (100 req/15min)
  - [x] 7.5 Setup rate limiting auth (10 req/15min)
  - [x] 7.6 Setup rate limiting login (5 tentatives/15min)

## Sprint 2 — KYC & Upload

- [x] 8. Configurer Cloudinary + Multer
  - [x] 8.1 Setup Cloudinary SDK
  - [x] 8.2 Configurer Multer pour upload fichiers (images)
  - [x] 8.3 Créer middleware uploadToCloudinary
  - [x] 8.4 Chiffrer URLs Cloudinary avant stockage BDD

- [x] 9. Implémenter endpoints KYC
  - [x] 9.1 POST /api/kyc/soumettre — Upload document + selfie
  - [x] 9.2 POST /api/kyc/entreprise — Upload RCCM (organisateur)
  - [x] 9.3 GET /api/kyc/statut — Statut KYC utilisateur
  - [x] 9.4 PUT /api/kyc/photo-profil — Mettre à jour photo profil
  - [x] 9.5 GET /api/kyc/admin/liste — Liste KYC en attente (admin)
  - [x] 9.6 POST /api/kyc/admin/valider — Valider KYC
  - [x] 9.7 POST /api/kyc/admin/rejeter — Rejeter avec raison

- [x] 10. Implémenter service SMS Africa's Talking
  - [x] 10.1 Configurer SDK Africa's Talking
  - [x] 10.2 Créer tous les templates SMS (12 templates)
  - [x] 10.3 Créer service smsService avec méthodes pour chaque template
  - [x] 10.4 Gérer mode sandbox vs production

## Sprint 3 — Smart Contract

- [x] 11. Développer TontineChain.sol
  - [x] 11.1 Définir structs (Tontine, Membre, ReglePenalite, Paiement)
  - [x] 11.2 Implémenter createTontine() avec frais 500 FCFA
  - [x] 11.3 Implémenter joinTontineByCode()
  - [x] 11.4 Implémenter getTontinePreview()
  - [x] 11.5 Implémenter payContribution()
  - [x] 11.6 Implémenter _releasePot() — libération hebdo (Jour 7)
  - [x] 11.7 Implémenter _releasePot() — libération mensuel (dernier jour)
  - [x] 11.8 Implémenter calcul frais hebdo (4% total)
  - [x] 11.9 Implémenter calcul frais mensuel (règle N-1 jours)
  - [x] 11.10 Implémenter checkLatePayments() — vérification retards
  - [x] 11.11 Implémenter setBeneficiaryOrder()
  - [x] 11.12 Implémenter dissoudre()
  - [x] 11.13 Implémenter repayDebt() — remboursement dette blacklist
  - [x] 11.14 Implémenter setOfficialContact() — onlySuperAdmin
  - [x] 11.15 Ajouter ReentrancyGuard sur toutes les fonctions de transfert
  - [x] 11.16 Ajouter emergency pause function (Pausable)
  - [x] 11.17 Implémenter tous les modifiers RBAC
  - [x] 11.18 Émettre tous les events définis
  - [x] 11.19 Implémenter toutes les fonctions de lecture (view)

- [x] 12. Tests et déploiement smart contract
  - [x] 12.1 Écrire tests Hardhat (coverage > 80%)
  - [x] 12.2 Tester libération hebdomadaire
  - [x] 12.3 Tester libération mensuelle et calcul N-1
  - [x] 12.4 Tester pénalités automatiques
  - [x] 12.5 Tester dissolution anticipée
  - [x] 12.6 Tester remboursement dette
  - [ ] 12.7 Déployer sur Mumbai testnet
  - [x] 12.8 Créer script deploy.ts avec Hardhat

## Sprint 4 — Backend Tontines & Paiements

- [x] 13. Implémenter modèles MongoDB Tontine & Paiement
  - [x] 13.1 Créer modèle Tontine avec tous les champs
  - [x] 13.2 Créer modèle Paiement avec tous les champs
  - [x] 13.3 Créer modèle Notification
  - [x] 13.4 Créer modèle Config

- [x] 14. Implémenter endpoints tontines
  - [x] 14.1 POST /api/tontines — Créer tontine + déployer contrat
  - [x] 14.2 GET /api/tontines — Mes tontines
  - [x] 14.3 GET /api/tontines/apercu/:code — Aperçu avant rejoindre
  - [x] 14.4 POST /api/tontines/rejoindre — Rejoindre par code
  - [x] 14.5 GET /api/tontines/:id — Détails tontine
  - [x] 14.6 PUT /api/tontines/:id/ordre — Définir ordre bénéficiaires
  - [x] 14.7 POST /api/tontines/:id/inviter — Inviter par SMS
  - [x] 14.8 POST /api/tontines/:id/dissoudre — Dissolution anticipée

- [x] 15. Implémenter endpoints paiements
  - [x] 15.1 POST /api/paiements/initier — Initier paiement MoMo (simulation)
  - [x] 15.2 POST /api/paiements/confirmer — Webhook confirmation + enregistrement blockchain
  - [x] 15.3 GET /api/paiements/tontine/:id — Paiements d'une tontine
  - [x] 15.4 GET /api/paiements/historique — Mon historique
  - [x] 15.5 POST /api/paiements/motif-retard — Soumettre motif retard
  - [x] 15.6 POST /api/paiements/rembourser-dette — Rembourser dette blacklist

- [x] 16. Implémenter cron jobs
  - [x] 16.1 Job pénalités (toutes les heures) — vérifier retards + appliquer sanctions
  - [x] 16.2 Job libération (minuit) — vérifier dates + libérer cagnottes
  - [x] 16.3 Job rappels paiement (J-1 avant échéance) — SMS rappel

- [x] 17. Implémenter Socket.io notifications temps réel
  - [x] 17.1 Configurer Socket.io sur le serveur Express
  - [x] 17.2 Créer service notificationService
  - [x] 17.3 Implémenter tous les types de notifications (23 types)
  - [x] 17.4 Endpoints notifications (GET, PUT lue, PUT tout-lire, DELETE)

## Sprint 5 — Frontend Auth & Layout

- [x] 18. Créer composants UI réutilisables
  - [x] 18.1 Button.tsx (variants: primary, secondary, outline, danger; sizes: sm, md, lg)
  - [x] 18.2 Input.tsx (types: text, tel, password, avec validation)
  - [x] 18.3 Card.tsx + CardHeader + CardBody + CardFooter
  - [x] 18.4 Avatar.tsx (initiales + image)
  - [x] 18.5 Badge.tsx (status, severity)
  - [x] 18.6 ProgressBar.tsx (linear + circular)
  - [x] 18.7 Modal.tsx (confirmations)
  - [x] 18.8 Toast.tsx (success/error/warning/info)
  - [x] 18.9 Spinner.tsx (loading)
  - [x] 18.10 PinInput.tsx (6 chiffres, clavier numérique)

- [x] 19. Créer layouts responsive
  - [x] 19.1 Layout Mobile avec BottomNavigation
  - [x] 19.2 Layout Desktop avec Sidebar (240px)
  - [x] 19.3 Layout Tablette avec Sidebar réduite
  - [x] 19.4 Header commun avec notifications badge
  - [x] 19.5 FAB (Floating Action Button) mobile

- [x] 20. Implémenter pages auth
  - [x] 20.1 SplashScreen (logo animé, 3s → /onboarding)
  - [x] 20.2 Onboarding (3 slides avec Framer Motion)
  - [x] 20.3 ChoixRole (Membre ou Organisateur)
  - [x] 20.4 Connexion (téléphone + PIN clavier numérique)
  - [x] 20.5 InscriptionIdentite (prénom, nom, téléphone, ville)
  - [x] 20.6 InscriptionVerification (OTP 6 chiffres)
  - [x] 20.7 InscriptionPin (créer PIN + confirmation)
  - [x] 20.8 InscriptionKYC (upload document + selfie caméra)
  - [x] 20.9 InscriptionEntreprise (RCCM + IFU + document)
  - [x] 20.10 InscriptionAttente (statut temps réel via Socket.io)
  - [x] 20.11 PinOublie (3 étapes)

- [x] 21. Implémenter AuthContext + ProtectedRoute
  - [x] 21.1 AuthContext avec JWT (pas localStorage pour tokens)
  - [x] 21.2 ProtectedRoute wrapper avec vérification rôle
  - [x] 21.3 Token refresh interceptor Axios (auto-refresh sur 401)
  - [x] 21.4 Logout broadcast sur tous les onglets (BroadcastChannel)
  - [x] 21.5 BlockchainContext (connexion MetaMask + Polygon)

## Sprint 6 — Frontend KYC & Selfie

- [x] 22. Implémenter capture selfie caméra
  - [x] 22.1 Composant CameraCapture avec getUserMedia()
  - [x] 22.2 useEffect pour attacher stream APRÈS rendu (bug fix)
  - [x] 22.3 Cadre oval pour positionner le visage
  - [x] 22.4 Détection visage simulée (2s)
  - [x] 22.5 Countdown 3...2...1 avant capture
  - [x] 22.6 Canvas capture → dataURL → upload
  - [x] 22.7 Bouton "Reprendre"
  - [x] 22.8 translate="no" sur tous les wrappers (bug extensions)
  - [x] 22.9 suppressHydrationWarning sur divs dynamiques

- [x] 23. Implémenter pages profil
  - [x] 23.1 Page Profil complète (infos, KYC statut, score fiabilité)
  - [x] 23.2 Page modifier photo profil
  - [x] 23.3 Page re-soumettre KYC (si rejeté)
  - [x] 23.4 Page re-soumettre entreprise (si rejeté)
  - [x] 23.5 Page Blacklist avec remboursement dette

## Sprint 7 — Frontend Organisateur

- [x] 24. Implémenter création tontine (5 étapes)
  - [x] 24.1 Étape 1 — Règles de base (nom, montant, fréquence, membres max, date)
  - [x] 24.2 Étape 2 — Règles pénalités (interface dynamique, ajouter/supprimer délais)
  - [x] 24.3 Étape 3 — Ajouter membres (par numéro téléphone)
  - [x] 24.4 Étape 4 — Ordre bénéficiaires (drag & drop ou aléatoire)
  - [x] 24.5 Étape 5 — Données autorités (tel SMS + email)
  - [x] 24.6 Confirmation — Résumé + déploiement blockchain + paiement 500 FCFA

- [x] 25. Implémenter dashboard organisateur
  - [x] 25.1 Dashboard Mobile (bottom nav, FAB, stats 2 colonnes)
  - [x] 25.2 Dashboard Desktop (sidebar, stats 3 colonnes, grille tontines)
  - [x] 25.3 Page gestion tontine (état paiements membres)
  - [x] 25.4 Page incidents (motifs retard, exemptions)
  - [x] 25.5 Page historique (journal d'activités)
  - [x] 25.6 Page libération cagnotte
  - [x] 25.7 Page revenus (commissions)
  - [x] 25.8 Page historique paiements

## Sprint 8 — Frontend Membre

- [x] 26. Implémenter dashboard membre
  - [x] 26.1 Dashboard Mobile (bottom nav, mes tontines, prochains paiements)
  - [x] 26.2 Dashboard Desktop (sidebar, vue complète)
  - [x] 26.3 Page rejoindre tontine (code manuel + QR scan)
  - [x] 26.4 Page suivi tour (qui a payé, compte à rebours)
  - [x] 26.5 Page payer cotisation (MTN MoMo / Moov Money / simulation)
  - [x] 26.6 Modal motif retard (texte + justificatif photo)
  - [x] 26.7 Page confirmation paiement (reçu + hash blockchain)
  - [x] 26.8 Page prochain tour (compte à rebours)
  - [x] 26.9 Page historique paiements

## Sprint 9 — Frontend Super Admin

- [x] 27. Implémenter application super admin
  - [x] 27.1 Page login admin (email + mot de passe)
  - [x] 27.2 Dashboard (stats globales, graphique Recharts, activité temps réel)
  - [x] 27.3 Page KYC (liste en attente, onglets identité/entreprise, valider/rejeter)
  - [x] 27.4 Page détail KYC utilisateur (documents en grand, historique)
  - [x] 27.5 Page utilisateurs (tableau, filtres, recherche, pagination)
  - [x] 27.6 Page détail utilisateur (infos, tontines, paiements, actions)
  - [x] 27.7 Page tontines (tableau, filtres, pagination)
  - [x] 27.8 Page détail tontine (membres, tours, incidents, revenus)
  - [x] 27.9 Page incidents (par tontine, type, statut)
  - [x] 27.10 Page revenus DTC (graphiques Recharts, export CSV)
  - [x] 27.11 Page configuration (numéro officiel, frais, wallet)

## Sprint 10 — Backend Admin & Config

- [x] 28. Implémenter endpoints admin
  - [x] 28.1 POST /api/admin/login — Login super admin
  - [x] 28.2 GET /api/admin/dashboard — Stats globales
  - [x] 28.3 GET /api/admin/utilisateurs — Liste avec filtres
  - [x] 28.4 GET /api/admin/utilisateurs/:id — Détail utilisateur
  - [x] 28.5 PUT /api/admin/utilisateurs/:id/suspendre
  - [x] 28.6 PUT /api/admin/utilisateurs/:id/activer
  - [x] 28.7 PUT /api/admin/utilisateurs/:id/blacklister
  - [x] 28.8 GET /api/admin/tontines — Toutes les tontines
  - [x] 28.9 GET /api/admin/incidents — Incidents en cours
  - [x] 28.10 GET /api/admin/revenus — Stats revenus DTC
  - [x] 28.11 GET /api/admin/kyc/en-attente — KYC en attente

- [x] 29. Implémenter endpoints config
  - [x] 29.1 GET /api/config/numero-officiel — Lire depuis contrat
  - [x] 29.2 PUT /api/config/numero-officiel — Modifier via Ethers.js → setOfficialContact()
  - [x] 29.3 GET /api/config/frais — Frais actuels
  - [x] 29.4 PUT /api/config/frais — Modifier frais

## Sprint 11 — Blockchain Frontend Integration

- [x] 30. Implémenter hooks blockchain React
  - [x] 30.1 useTontine() — load détails, créer, rejoindre
  - [x] 30.2 useMember() — wallet, KYC on-chain, blacklist
  - [x] 30.3 usePayment() — payerCotisation, rembourserDette, écouter events
  - [x] 30.4 Connexion MetaMask + switch vers Polygon
  - [x] 30.5 Écouter events blockchain en temps réel

- [x] 31. Intégrer paiement simulation hackathon
  - [x] 31.1 Bouton "Simuler paiement MTN MoMo confirmé"
  - [x] 31.2 Bouton "Simuler paiement Moov Money confirmé"
  - [x] 31.3 Flow complet simulation → webhook → blockchain → reçu

## Sprint 12 — Tests & Qualité

- [x] 32. Tests unitaires backend
  - [x] 32.1 Tests fonctions chiffrement (100% coverage)
  - [x] 32.2 Tests auth service (login, register, refresh)
  - [x] 32.3 Tests calcul frais hebdo et mensuel
  - [x] 32.4 Tests calcul score fiabilité
  - [x] 32.5 Tests cron jobs (pénalités, libération)

- [x] 33. Tests unitaires frontend
  - [x] 33.1 Tests formatCFA.ts (100% coverage)
  - [x] 33.2 Tests formatDate.ts (100% coverage)
  - [x] 33.3 Tests reliabilityScore.ts (100% coverage)
  - [x] 33.4 Tests AuthContext (login, logout, register)
  - [x] 33.5 Tests composants UI (Button, Input, Badge, Card)

- [x] 34. Tests E2E Cypress
  - [x] 34.1 Flow inscription complet (OTP → KYC → attente)
  - [x] 34.2 Flow connexion + déconnexion
  - [x] 34.3 Flow création tontine (5 étapes)
  - [x] 34.4 Flow rejoindre tontine
  - [x] 34.5 Flow paiement cotisation (simulation)

## Sprint 13 — Performance & Go-Live

- [x] 35. Optimisation performance frontend
  - [x] 35.1 Code splitting lazy routes (< 150KB main bundle)
  - [x] 35.2 Optimisation images (< 100KB, WebP)
  - [x] 35.3 React.memo + useMemo stratégiques
  - [x] 35.4 Lighthouse score > 80

- [x] 36. Documentation
  - [x] 36.1 docs/SETUP.md — Guide installation locale
  - [x] 36.2 docs/API.md — Documentation endpoints (OpenAPI)
  - [x] 36.3 docs/BLOCKCHAIN.md — ABI, events, gas estimates
  - [x] 36.4 docs/SECURITY.md — Modèle de menaces, mitigations
  - [x] 36.5 README.md complet

- [ ] 37. Déploiement production
  - [x] 37.1 Déployer backend sur Railway
  - [x] 37.2 Déployer frontend sur Vercel
  - [x] 37.3 Déployer admin sur Vercel
  - [ ] 37.4 Déployer smart contract sur Polygon mainnet
  - [x] 37.5 Configurer variables d'environnement production
  - [ ] 37.6 Vérifier contrat sur Etherscan


