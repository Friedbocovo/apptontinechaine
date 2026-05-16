# Requirements — TontineChain DApp

## Introduction

TontineChain est une DApp (application décentralisée) qui digitalise et sécurise les tontines béninoises via la blockchain Polygon. La plateforme comprend trois applications : le frontend principal (membres et organisateurs), le super admin, et le backend API.

## Requirements

### 1. Authentification & Sécurité

#### 1.1 Inscription par OTP SMS
**User Story:** En tant que nouvel utilisateur, je veux m'inscrire via mon numéro de téléphone avec un code OTP SMS pour créer mon compte de façon sécurisée.

**Acceptance Criteria:**
- Le système envoie un OTP à 6 chiffres via Africa's Talking
- L'OTP expire après 10 minutes
- Maximum 5 tentatives de vérification avant blocage
- L'utilisateur choisit son rôle (Membre ou Organisateur) lors de l'inscription
- Le PIN de 6 chiffres est hashé avec bcrypt avant stockage

#### 1.2 Connexion PIN + JWT
**User Story:** En tant qu'utilisateur inscrit, je veux me connecter avec mon téléphone et mon PIN pour accéder à mon compte.

**Acceptance Criteria:**
- Connexion via numéro de téléphone + PIN 6 chiffres
- Génération d'un access token JWT (15 min) et refresh token (7 jours)
- Maximum 5 appareils simultanés (refresh tokens)
- Blocage après 5 tentatives PIN échouées
- Session expire après 30 min d'inactivité

#### 1.3 KYC — Vérification d'identité
**User Story:** En tant qu'utilisateur, je veux soumettre mes documents d'identité pour valider mon profil et accéder aux fonctionnalités complètes.

**Acceptance Criteria:**
- Upload document (CNI / CIP / CNI Biométrique / Passeport) vers Cloudinary
- Capture selfie via caméra directement dans l'app
- Le selfie devient la photo de profil par défaut
- Statut KYC : non_soumis → en_attente → valide / rejete
- Super Admin valide ou rejette avec raison
- Notification SMS + in-app après décision
- Possibilité de re-soumettre si rejeté

#### 1.4 Vérification Entreprise (Organisateur)
**User Story:** En tant qu'organisateur, je veux soumettre mes documents d'entreprise pour pouvoir créer des tontines.

**Acceptance Criteria:**
- Upload document RCCM + numéro RCCM + numéro IFU
- Type entreprise : Établissement ou Société
- Les DEUX validations (KYC identité + entreprise) requises pour créer une tontine
- Re-soumission possible depuis le profil si rejeté

#### 1.5 PIN Oublié
**User Story:** En tant qu'utilisateur, je veux réinitialiser mon PIN via SMS si je l'oublie.

**Acceptance Criteria:**
- 3 étapes : téléphone → code SMS → nouveau PIN
- Token reset valide 10 minutes
- Tous les refresh tokens révoqués après reset (déconnexion tous appareils)

### 2. Gestion des Tontines (Organisateur)

#### 2.1 Création de Tontine
**User Story:** En tant qu'organisateur validé, je veux créer une tontine avec des règles personnalisées pour gérer l'épargne collective de mon groupe.

**Acceptance Criteria:**
- Paramètres : nom, montant cotisation (FCFA), fréquence (hebdomadaire/mensuel), nombre max membres (2-50), date début, ordre aléatoire ou manuel
- Frais de création : 500 FCFA (couvre déploiement smart contract + SMS)
- Code invitation unique généré (ex: TC-ABC123)
- Déploiement smart contract sur Polygon au moment de la création
- Organisateur peut participer ou non à la tontine

#### 2.2 Règles de Pénalités Personnalisées
**User Story:** En tant qu'organisateur, je veux définir mes propres règles de pénalités avant la création pour automatiser la gestion des retards.

**Acceptance Criteria:**
- Interface dynamique : ajouter autant de délais que souhaité
- Pour chaque délai : nombre de jours + type de sanction
- Types de sanctions : avertissement / augmentation (montant custom) / suppression (exclusion)
- Au moins 1 règle obligatoire
- Règles triées par nombre de jours croissant
- Le smart contract applique les règles automatiquement

#### 2.3 Gestion des Membres
**User Story:** En tant qu'organisateur, je veux inviter et gérer les membres de ma tontine.

**Acceptance Criteria:**
- Invitation par numéro de téléphone (SMS envoyé avec code)
- Définir l'ordre des bénéficiaires (manuel ou aléatoire)
- Voir le statut de paiement de chaque membre en temps réel
- Voir les motifs de retard soumis par les membres
- Accorder des exemptions si motif valide

#### 2.4 Données Autorités
**User Story:** En tant qu'organisateur, je veux enregistrer les contacts des autorités pour les signalements automatiques en cas d'incident grave.

**Acceptance Criteria:**
- Numéro téléphone SMS autorités (chiffré AES-256)
- Email autorités (chiffré AES-256)
- Utilisé pour signalements automatiques via smart contract

### 3. Participation Membre

#### 3.1 Rejoindre une Tontine
**User Story:** En tant que membre, je veux rejoindre une tontine via un code d'invitation pour participer à l'épargne collective.

**Acceptance Criteria:**
- Saisie manuelle du code ou scan QR
- Aperçu de la tontine avant de rejoindre (nom, montant, fréquence, membres actuels)
- Validation KYC requise pour rejoindre
- Confirmation via smart contract

#### 3.2 Paiement de Cotisation
**User Story:** En tant que membre, je veux payer ma cotisation via Mobile Money pour contribuer à la cagnotte du tour en cours.

**Acceptance Criteria:**
- Choix MTN MoMo ou Moov Money
- Mode simulation pour le hackathon (bouton "Simuler paiement confirmé")
- Confirmation enregistrée sur blockchain Polygon
- Reçu numérique généré avec hash blockchain
- Notification in-app + SMS de confirmation
- Possibilité de soumettre un motif de retard involontaire

#### 3.3 Suivi du Tour
**User Story:** En tant que membre, je veux voir en temps réel qui a payé dans le tour en cours pour suivre l'avancement de la tontine.

**Acceptance Criteria:**
- Liste des membres avec statut paiement (payé / en attente / en retard)
- Compte à rebours jusqu'à la libération de la cagnotte
- Historique de mes paiements
- Notification quand c'est mon tour de recevoir la cagnotte

### 4. Smart Contract & Blockchain

#### 4.1 Libération Automatique de la Cagnotte
**User Story:** En tant que bénéficiaire, je veux recevoir automatiquement la cagnotte à la date prévue sans intervention manuelle.

**Acceptance Criteria:**
- Hebdomadaire : libération automatique le Jour 7 (même si tout le monde a payé avant)
- Mensuel : libération automatique le dernier jour du mois
- Cron job vérifie chaque nuit à minuit
- Distribution automatique des commissions

#### 4.2 Modèle de Frais
**User Story:** En tant qu'utilisateur, je veux que les frais soient prélevés automatiquement et transparents.

**Acceptance Criteria:**
- Tontine hebdomadaire : 4% total (1% DTC + 1% orga + 1.5% MoMo + 0.5% gas)
- Tontine mensuelle : règle N-1 jours (45% DTC + 55% orga sur le jour restant)
- Commission organisateur toujours versée (qu'il participe ou non)
- Bénéficiaire reçoit 96% de la cagnotte (hebdo)

#### 4.3 Pénalités Automatiques
**User Story:** En tant qu'organisateur, je veux que les pénalités soient appliquées automatiquement selon mes règles définies.

**Acceptance Criteria:**
- Cron job vérifie chaque heure les paiements en retard
- Application automatique selon les règles (avertissement / augmentation / exclusion)
- Score fiabilité diminue à chaque pénalité (-15% par pénalité, min 0)
- Notification SMS + in-app au membre et à l'organisateur
- Membre exclu : dette calculée et enregistrée sur blockchain

#### 4.4 Sécurité Smart Contract
**User Story:** En tant qu'utilisateur, je veux que les fonds soient protégés par un smart contract audité et sécurisé.

**Acceptance Criteria:**
- ReentrancyGuard sur toutes les fonctions de transfert
- Emergency pause function (circuit breaker)
- RBAC : onlyOrganizer, onlyMember, onlySuperAdmin
- Événements émis pour toutes les actions (forensics)
- Déployé sur Mumbai testnet puis Polygon mainnet

### 5. Super Admin

#### 5.1 Validation KYC
**User Story:** En tant que super admin, je veux valider ou rejeter les demandes KYC pour contrôler l'accès à la plateforme.

**Acceptance Criteria:**
- Liste KYC en attente avec badge urgent
- Onglets : KYC Identité / Vérification Entreprise
- Voir photo + document en grand
- Valider ou rejeter avec raison obligatoire
- Notification automatique à l'utilisateur

#### 5.2 Gestion Utilisateurs
**User Story:** En tant que super admin, je veux gérer tous les utilisateurs de la plateforme.

**Acceptance Criteria:**
- Liste avec filtres (rôle, statut KYC, blacklist)
- Recherche par nom/téléphone
- Actions : suspendre / activer / blacklister
- Voir score fiabilité et historique paiements

#### 5.3 Dashboard Revenus DTC
**User Story:** En tant que super admin, je veux voir les revenus générés par la plateforme.

**Acceptance Criteria:**
- Revenus totaux, par mois, par type (hebdo/mensuel)
- Graphique barres (Recharts)
- Export CSV
- Commissions perçues vs frais

#### 5.4 Configuration Numéro Officiel
**User Story:** En tant que super admin, je veux modifier le numéro officiel des autorités stocké dans le smart contract.

**Acceptance Criteria:**
- Lecture du numéro actuel depuis le contrat
- Modification via appel Ethers.js → setOfficialContact()
- Transaction blockchain confirmée
- Cache BDD mis à jour

### 6. Sécurité & Données

#### 6.1 Chiffrement des Données Personnelles
**User Story:** En tant qu'utilisateur, je veux que mes données personnelles soient protégées contre les accès non autorisés.

**Acceptance Criteria:**
- Chiffrement AES-256 (crypto-js) pour : nom, prénom, téléphone, email, ville, URLs documents, numéros MoMo, contacts autorités, RCCM, IFU
- Hash SHA256 du téléphone pour la recherche rapide
- Jamais exposer les données brutes dans les réponses API

#### 6.2 Score de Fiabilité
**User Story:** En tant qu'organisateur, je veux voir le score de fiabilité des membres pour évaluer leur historique de paiement.

**Acceptance Criteria:**
- Score 0-100, défaut 100
- -15 points par pénalité reçue
- Affichage : 80-100% vert (excellent), 50-79% orange (moyen), 0-49% rouge (risque)
- Visible sur profil, dashboard organisateur, super admin

#### 6.3 Blacklist & Remboursement Dette
**User Story:** En tant qu'utilisateur blacklisté, je veux pouvoir rembourser ma dette pour lever ma blacklist.

**Acceptance Criteria:**
- Paiement partiel ou total de la dette
- Blacklist levée uniquement si dette = 0
- Distribution proportionnelle aux créanciers
- Page dédiée /blacklist avec montant restant

### 7. Notifications

#### 7.1 Notifications Temps Réel
**User Story:** En tant qu'utilisateur, je veux recevoir des notifications en temps réel pour rester informé des événements de ma tontine.

**Acceptance Criteria:**
- Notifications in-app via Socket.io
- SMS via Africa's Talking pour événements critiques
- Types : KYC validé/rejeté, invitation tontine, rappel paiement, pénalité, cagnotte reçue, nouveau tour, blacklist, etc.
- Marquer comme lu / tout lire / supprimer

### 8. Interface Utilisateur

#### 8.1 Design Responsive
**User Story:** En tant qu'utilisateur, je veux une interface adaptée à mon appareil pour une expérience optimale.

**Acceptance Criteria:**
- Mobile : layout natif avec bottom navigation et FAB
- Tablette : layout adapté avec sidebar réduite
- Desktop : vrai layout desktop avec sidebar complète (pas mobile centré)
- Palette : vert #1B5E4B, orange #F5A623, beige #F5F2ED
- Aucun emoji — Lucide React pour toutes les icônes SVG

#### 8.2 Dissolution Anticipée
**User Story:** En tant qu'organisateur, je veux pouvoir dissoudre une tontine avant son terme si nécessaire.

**Acceptance Criteria:**
- Confirmation avec raison obligatoire
- Calcul automatique remboursements (membres n'ayant pas reçu)
- Dettes enregistrées (membres ayant reçu avant leur tour complet)
- Distribution automatique des fonds restants
- Notification SMS + in-app à tous les membres

## Correctness Properties

1. **Libération exacte** : La cagnotte est libérée exactement au Jour 7 (hebdo) ou dernier jour du mois (mensuel), jamais avant
2. **Frais corrects** : La somme des frais prélevés = exactement 4% (hebdo) ou la règle N-1 (mensuel), le bénéficiaire reçoit le reste
3. **Pénalités déterministes** : Pour un même nombre de jours de retard, la même sanction est toujours appliquée selon les règles définies
4. **Chiffrement systématique** : Aucune donnée personnelle sensible n'est stockée en clair en base de données
5. **Score fiabilité monotone** : Le score ne peut qu'augmenter (reset) ou diminuer (pénalité), jamais dépasser 100
6. **Blacklist conditionnelle** : Un utilisateur blacklisté ne peut être réactivé que si sa dette totale = 0
7. **Unicité code invitation** : Deux tontines ne peuvent jamais avoir le même code d'invitation
8. **JWT rotation** : Un refresh token utilisé est immédiatement invalidé (rotation)
