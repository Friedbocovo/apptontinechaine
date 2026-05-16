# Design — TontineChain DApp

## Overview

TontineChain est une architecture 3-tiers composée de :
1. **Frontend Principal** (React 18) — Membres & Organisateurs
2. **Frontend Super Admin** (React 18) — Administration plateforme
3. **Backend API** (Node.js/Express) — Logique métier & données
4. **Smart Contract** (Solidity 0.8.19) — Gestion fonds sur Polygon

---

## Architecture Système

┌─────────────────────────────────────────────────────────┐ │ CLIENTS │ │ tontinechain.com │ admin.tontinechain.com │ │ React 18 + Ethers.js│ React 18 (Desktop only) │ └──────────┬───────────┴──────────┬────────────────────────┘ │ │ ▼ ▼ ┌─────────────────────────────────────────────────────────┐ │ api.tontinechain.com │ │ Node.js + Express + Socket.io │ │ Auth │ KYC │ Tontines │ Paiements │ Notifications │ └──────────┬───────────────────────┬────────────────────────┘ │ │ ▼ ▼ ┌──────────────────┐ ┌──────────────────────────────────┐ │ MongoDB Atlas │ │ Polygon Blockchain │ │ + Redis │ │ TontineChain.sol │ └──────────────────┘ └──────────────────────────────────┘ │ ▼ ┌──────────────────────────────────────────────────────────┐ │ Services Externes │ │ Cloudinary │ Africa's Talking │ Nodemailer │ Sentry │ └──────────────────────────────────────────────────────────┘


---

## Structure des Projets

### Backend (`/backend`)
backend/ ├── src/ │ ├── auth/ │ │ ├── auth.controller.ts │ │ ├── auth.service.ts │ │ ├── auth.middleware.ts │ │ └── jwt.strategy.ts │ ├── user/ │ │ ├── user.entity.ts │ │ ├── user.service.ts │ │ └── user.repository.ts │ ├── tontine/ │ │ ├── tontine.controller.ts │ │ ├── tontine.service.ts │ │ └── tontine.model.ts │ ├── paiement/ │ │ ├── paiement.controller.ts │ │ ├── paiement.service.ts │ │ └── paiement.model.ts │ ├── kyc/ │ │ ├── kyc.controller.ts │ │ └── kyc.service.ts │ ├── notification/ │ │ ├── notification.service.ts │ │ └── notification.model.ts │ ├── admin/ │ │ ├── admin.controller.ts │ │ └── admin.service.ts │ ├── blockchain/ │ │ ├── blockchain.service.ts │ │ └── contract.abi.json │ ├── config/ │ │ ├── database.ts │ │ ├── encryption.ts │ │ └── constants.ts │ ├── utils/ │ │ ├── hash.ts │ │ ├── sms.ts │ │ └── validators.ts │ ├── jobs/ │ │ ├── penalite.job.ts │ │ └── liberation.job.ts │ └── main.ts ├── tests/ ├── package.json └── .env.example


### Frontend Principal (`/frontend`)
frontend/ ├── src/ │ ├── pages/ │ │ ├── auth/ │ │ │ ├── SplashScreen.tsx │ │ │ ├── Onboarding.tsx │ │ │ ├── ChoixRole.tsx │ │ │ ├── Connexion.tsx │ │ │ └── inscription/ │ │ ├── membre/ │ │ │ ├── Dashboard.tsx │ │ │ ├── Rejoindre.tsx │ │ │ └── tontine/ │ │ ├── organisateur/ │ │ │ ├── Dashboard.tsx │ │ │ ├── creer/ │ │ │ └── tontine/ │ │ └── shared/ │ │ ├── Profil.tsx │ │ ├── Notifications.tsx │ │ └── Blacklist.tsx │ ├── components/ │ │ ├── ui/ │ │ │ ├── Button.tsx │ │ │ ├── Input.tsx │ │ │ ├── Card.tsx │ │ │ ├── Avatar.tsx │ │ │ ├── Badge.tsx │ │ │ ├── Modal.tsx │ │ │ ├── Toast.tsx │ │ │ └── ProgressBar.tsx │ │ └── layout/ │ │ ├── Sidebar.tsx │ │ ├── BottomNav.tsx │ │ └── Header.tsx │ ├── context/ │ │ ├── AuthContext.tsx │ │ └── BlockchainContext.tsx │ ├── hooks/ │ │ ├── useTontine.ts │ │ ├── useMember.ts │ │ └── usePayment.ts │ ├── blockchain/ │ │ ├── provider.ts │ │ └── contracts.ts │ ├── services/ │ │ └── api.ts │ └── utils/ │ ├── formatCFA.ts │ ├── formatDate.ts │ └── reliabilityScore.ts


### Smart Contract (`/blockchain`)
blockchain/ ├── contracts/ │ └── TontineChain.sol ├── scripts/ │ └── deploy.ts ├── test/ │ └── TontineChain.test.ts ├── hardhat.config.ts └── package.json


---

## Modèles de Données

### User (MongoDB)
```typescript
interface User {
  _id: ObjectId;
  // Non chiffré
  role: 'membre' | 'organisateur' | 'superadmin';
  statut: 'actif' | 'inactif' | 'suspendu' | 'blackliste';
  telephoneHash: string; // SHA256
  // Chiffré AES-256
  nomChiffre: string;
  prenomChiffre: string;
  telephoneChiffre: string;
  emailChiffre?: string;
  villeChiffree: string;
  // Auth
  pin: string; // bcrypt
  refreshTokens: string[]; // max 5
  derniereConnexion: Date;
  photoProfil?: string; // URL Cloudinary
  // KYC
  kyc: {
    statut: 'non_soumis' | 'en_attente' | 'valide' | 'rejete';
    typeDocument?: 'cni' | 'cip' | 'cni_biometrique' | 'passeport';
    documentUrl?: string;
    selfieUrl?: string;
    raisonRejet?: string;
    dateValidation?: Date;
    nombreTentatives: number;
  };
  // Entreprise (organisateur)
  entreprise?: {
    statut: 'non_soumis' | 'en_attente' | 'valide' | 'rejete';
    rccmChiffre?: string;
    ifuChiffre?: string;
    documentRccmUrl?: string;
    typeEntreprise?: 'etablissement' | 'societe';
    raisonRejet?: string;
    nombreTentatives: number;
  };
  scoreFiabilite: number; // 0-100, défaut 100
  blacklist: {
    estBlackliste: boolean;
    raison?: string;
    dateBlacklist?: Date;
    detteTotal: number;
    detteRemboursee: number;
  };
  tontinesIds: ObjectId[];
  walletAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}
Tontine (MongoDB)
interface Tontine {
  _id: ObjectId;
  nom: string;
  organisateurId: ObjectId;
  organisateurParticipe: boolean;
  montantCotisation: number; // FCFA
  frequence: 'hebdomadaire' | 'mensuel';
  nombreMaxMembres: number; // 2-50
  dateDebut: Date;
  ordreAleatoire: boolean;
  statut: 'en_attente' | 'actif' | 'termine' | 'dissous';
  tourActuel: number;
  cagnotteActuelle: number;
  prochaineLiberationDate: Date;
  membres: MembreTontine[];
  codeInvitation: string; // TC-XXXXXX unique
  reglesPenalites: ReglePenalite[];
  autoritesTelSmsChiffre?: string;
  autoritesEmailChiffre?: string;
  contractAddress?: string;
  txHashCreation?: string;
  chainId?: number;
  fraisPlateforme: number; // 1%
  fraisOrganisateur: number; // 1%
  historiquesTours: HistoriqueTour[];
  totalCommissionDTC: number;
  totalCommissionOrga: number;
  dissolutionDemandee: boolean;
  dissolutionRaison?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ReglePenalite {
  delaiJours: number;
  sanction: 'avertissement' | 'augmentation' | 'suppression';
  montantAugmentation?: number;
}

interface MembreTontine {
  userId: ObjectId;
  nom: string;
  telephone: string;
  ordre: number;
  statut: 'actif' | 'exclu' | 'en_retard' | 'averti';
  aRecu: boolean;
  totalCotise: number;
  nombrePenalites: number;
  dateAdhesion: Date;
}
Paiement (MongoDB)
interface Paiement {
  _id: ObjectId;
  tontineId: ObjectId;
  membreId: ObjectId;
  tourNumero: number;
  montantDu: number;
  montantPaye: number;
  montantPenalite: number;
  montantAugmentation: number;
  montantTotal: number;
  statut: 'en_attente' | 'partiel' | 'complete' | 'en_retard' | 'exclu';
  methodePaiement: 'mtn_momo' | 'moov_money' | 'simulation';
  referenceTransaction?: string;
  txHashBlockchain?: string;
  motifRetard?: string;
  justificatifRetardUrl?: string;
  dateEcheance: Date;
  datePaiement?: Date;
  penalitesAppliquees: PenaliteAppliquee[];
  joursRetard: number;
  createdAt: Date;
  updatedAt: Date;
}
Smart Contract Design
TontineChain.sol — Fonctions Clés
// Création
function createTontine(
  string memory _nom,
  uint256 _montantCotisation,
  FrequenceType _frequence,
  uint256 _maxMembres,
  uint256 _dateDebut,
  bool _estAleatoire,
  bool _organisateurParticipe,
  address _organizerWallet,
  ReglePenalite[] memory _regles
) public payable returns (uint256);

// Paiement cotisation
function payContribution(uint256 _tontineId, string memory _motif) public payable;

// Libération automatique (appelée par cron)
function releasePot(uint256 _tontineId) internal;

// Calcul frais hebdomadaire
// Bénéficiaire reçoit : montant * 96%
// DTC : montant * 1%
// Orga : montant * 1%
// MoMo : montant * 1.5%
// Gas : montant * 0.5%

// Calcul frais mensuel (règle N-1)
// cotisationJournaliere = montantCotisation / N
// cagnotteNette = cotisationJournaliere * (N-1) * nombreMembres
// revenu1Jour = cotisationJournaliere * 1 * nombreMembres
// DTC = revenu1Jour * 45%
// Orga = revenu1Jour * 55%

// Sécurité
modifier nonReentrant();
modifier whenNotPaused();
modifier onlyOrganizer(uint256 _tontineId);
modifier onlyMember(uint256 _tontineId);
modifier onlySuperAdmin();
Events
event TontineCreee(uint256 id, string nom, address organisateur);
event MembreRejoint(uint256 tontineId, address membre);
event CotisationPayee(uint256 tontineId, uint256 tour, address membre, uint256 montant);
event CagnotteLibeeree(uint256 tontineId, uint256 tour, address beneficiaire, uint256 montant);
event PenaliteAppliquee(uint256 tontineId, address membre, uint256 montant, string sanctionType);
event MembreExclu(uint256 tontineId, address membre);
event DetteEnregistree(uint256 tontineId, address membre, uint256 montant);
event TontineDissoute(uint256 tontineId, string raison);
event BlacklistLevee(address membre);
API Routes
Auth (/api/auth)
Méthode	Route	Description
POST	/envoyer-code	Envoyer OTP SMS
POST	/verifier-code	Vérifier OTP
POST	/inscription	Créer compte
POST	/connexion	Login → JWT
POST	/refresh	Nouveau access token
POST	/deconnexion	Logout
GET	/moi	Mon profil
POST	/pin-oublie/envoyer-code	SMS reset PIN
POST	/pin-oublie/verifier-code	Vérifier code reset
POST	/pin-oublie/nouveau-pin	Nouveau PIN
KYC (/api/kyc)
Méthode	Route	Description
POST	/soumettre	Upload document + selfie
POST	/entreprise	Upload RCCM (organisateur)
GET	/statut	Mon statut KYC
PUT	/photo-profil	Mettre à jour photo
GET	/admin/liste	[ADMIN] KYC en attente
POST	/admin/valider	[ADMIN] Valider KYC
POST	/admin/rejeter	[ADMIN] Rejeter avec raison
Tontines (/api/tontines)
Méthode	Route	Description
POST	/	Créer tontine
GET	/	Mes tontines
GET	/apercu/:code	Aperçu avant rejoindre
POST	/rejoindre	Rejoindre par code
GET	/:id	Détails tontine
PUT	/:id/ordre	Définir ordre bénéficiaires
POST	/:id/inviter	Inviter par téléphone
POST	/:id/dissoudre	Dissolution anticipée
Paiements (/api/paiements)
Méthode	Route	Description
POST	/initier	Initier paiement MoMo
POST	/confirmer	Webhook confirmation
GET	/tontine/:id	Paiements d'une tontine
GET	/historique	Mon historique
POST	/motif-retard	Soumettre motif retard
POST	/rembourser-dette	Rembourser dette blacklist
Sécurité
Chiffrement
// AES-256 avec crypto-js
import CryptoJS from 'crypto-js';

const CRYPTO_KEY = process.env.CRYPTO_SECRET_KEY; // 32 chars

export const encrypt = (data: string): string => {
  return CryptoJS.AES.encrypt(data, CRYPTO_KEY).toString();
};

export const decrypt = (encrypted: string): string => {
  const bytes = CryptoJS.AES.decrypt(encrypted, CRYPTO_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};

// SHA256 pour recherche téléphone
export const hashPhone = (phone: string): string => {
  return CryptoJS.SHA256(phone).toString();
};
Rate Limiting
// Global : 100 req/15min
// Auth : 10 req/15min
// Login : 5 tentatives/15min → 429 Too Many Requests
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Trop de tentatives. Réessayez dans 15 minutes.'
});
JWT
// Access token : 15 minutes
// Refresh token : 7 jours, max 5 par utilisateur
// Rotation : refresh token invalidé après usage
const generateTokens = (userId: string, role: string) => {
  const accessToken = jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
};
Cron Jobs
Job Pénalités (toutes les heures)
// Vérifie les paiements en retard
// Compare joursRetard avec les règles de la tontine
// Applique la sanction automatiquement
// Envoie SMS + notification
cron.schedule('0 * * * *', async () => {
  await penaliteService.checkAndApplyPenalties();
});
Job Libération (chaque nuit à minuit)
// Vérifie les tontines dont la date de libération est atteinte
// Hebdo : Jour 7 atteint → libérer
// Mensuel : dernier jour du mois → libérer
cron.schedule('0 0 * * *', async () => {
  await liberationService.checkAndRelease();
});
Frontend — Pages & Routes
Frontend Principal
Route	Composant	Accès
/	SplashScreen	Public
/onboarding	Onboarding	Public
/choix-role	ChoixRole	Public
/connexion	Connexion	Public
/inscription/identite	InscriptionIdentite	Public
/inscription/verification	InscriptionVerification	Public
/inscription/pin	InscriptionPin	Public
/inscription/kyc	InscriptionKYC	Public
/inscription/entreprise	InscriptionEntreprise	Organisateur
/inscription/attente	InscriptionAttente	Public
/membre	MembreDashboard	Membre validé
/membre/rejoindre	Rejoindre	Membre validé
/membre/tontine/:id	TontineDetail	Membre validé
/membre/tontine/:id/payer	Payer	Membre validé
/organisateur	OrganisateurDashboard	Organisateur validé
/organisateur/creer/regles	CreerRegles	Organisateur validé
/organisateur/creer/penalites	CreerPenalites	Organisateur validé
/organisateur/creer/membres	CreerMembres	Organisateur validé
/organisateur/creer/ordre	CreerOrdre	Organisateur validé
/organisateur/creer/autorites	CreerAutorites	Organisateur validé
/organisateur/creer/confirmation	CreerConfirmation	Organisateur validé
/organisateur/tontine/:id	GestionTontine	Organisateur validé
/profil	Profil	Authentifié
/notifications	Notifications	Authentifié
/blacklist	Blacklist	Authentifié
Frontend Admin
Route	Composant
/login	AdminLogin
/dashboard	AdminDashboard
/kyc	AdminKYC
/kyc/:userId	AdminKYCDetail
/utilisateurs	AdminUtilisateurs
/utilisateurs/:id	AdminUtilisateurDetail
/tontines	AdminTontines
/tontines/:id	AdminTontineDetail
/incidents	AdminIncidents
/revenus	AdminRevenus
/configuration	AdminConfiguration
Score de Fiabilité
const calculerScore = (nombrePenalites: number): number => {
  const baseScore = 100;
  const impactParPenalite = 15;
  return Math.max(0, baseScore - (nombrePenalites * impactParPenalite));
};

// Affichage
const getScoreLabel = (score: number) => {
  if (score >= 80) return { label: 'Excellent payeur', color: '#1B5E4B' };
  if (score >= 50) return { label: 'Payeur moyen', color: '#F5A623' };
  return { label: 'Payeur en risque', color: '#D94F3D' };
};
Variables d'Environnement
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
CRYPTO_SECRET_KEY=... # 32 caractères
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
AT_API_KEY=...
AT_USERNAME=...
AT_SENDER_ID=TontineChain
AT_ENV=sandbox
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
CONTRACT_ADDRESS=...
POLYGON_RPC_URL=https://polygon-rpc.com
PLATFORM_WALLET=...
SUPER_ADMIN_SECRET=...
FRONTEND_URL=https://tontinechain.vercel.app
ADMIN_URL=https://admin.tontinechain.vercel.app