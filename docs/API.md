# API Documentation - TontineChain

## Base URL
https://api.tontinechain.com/api

## Auth (/api/auth)
POST /auth/envoyer-code - Envoyer OTP SMS
POST /auth/verifier-code - Verifier OTP (10min, max 5 tentatives)
POST /auth/inscription - Creer compte
POST /auth/connexion - Login (max 5 tentatives/15min)
POST /auth/refresh - Renouveler tokens
POST /auth/deconnexion - Revoquer refresh token
GET  /auth/moi - Profil utilisateur
POST /auth/pin-oublie/envoyer-code - Etape 1 reset PIN
POST /auth/pin-oublie/verifier-code - Etape 2 reset PIN
POST /auth/pin-oublie/nouveau-pin - Etape 3 reset PIN

## KYC (/api/kyc)
POST /kyc/soumettre - Upload document + selfie
POST /kyc/entreprise - Upload dossier entreprise
GET  /kyc/statut - Statut KYC
PUT  /kyc/photo-profil - Mettre a jour photo
GET  /kyc/admin/liste - [ADMIN] KYC en attente
POST /kyc/admin/valider - [ADMIN] Valider KYC
POST /kyc/admin/rejeter - [ADMIN] Rejeter KYC

## Tontines (/api/tontines)
POST /tontines - Creer tontine
GET  /tontines - Mes tontines
GET  /tontines/apercu/:code - Apercu avant rejoindre
POST /tontines/rejoindre - Rejoindre par code
GET  /tontines/:id - Details tontine
PUT  /tontines/:id/ordre - Definir ordre beneficiaires
POST /tontines/:id/inviter - Inviter par SMS
POST /tontines/:id/dissoudre - Dissolution anticipee

## Paiements (/api/paiements)
POST /paiements/initier - Initier paiement MoMo
POST /paiements/confirmer - Webhook confirmation
GET  /paiements/tontine/:id - Paiements d une tontine
GET  /paiements/historique - Mon historique
POST /paiements/motif-retard - Soumettre motif retard
POST /paiements/rembourser-dette - Rembourser dette blacklist

## Notifications (/api/notifications)
GET    /notifications - Liste notifications
PUT    /notifications/:id/lue - Marquer comme lue
PUT    /notifications/tout-lire - Tout marquer comme lu
DELETE /notifications/:id - Supprimer

## Admin (/api/admin)
POST /admin/login - Login super admin
GET  /admin/dashboard - Stats globales
GET  /admin/utilisateurs - Liste utilisateurs
GET  /admin/utilisateurs/:id - Detail utilisateur
PUT  /admin/utilisateurs/:id/suspendre
PUT  /admin/utilisateurs/:id/activer
PUT  /admin/utilisateurs/:id/blacklister
GET  /admin/tontines - Toutes les tontines
GET  /admin/incidents - Incidents en cours
GET  /admin/revenus - Stats revenus DTC
GET  /admin/kyc/en-attente - KYC en attente

## Config (/api/config)
GET /config/numero-officiel
PUT /config/numero-officiel
GET /config/frais
PUT /config/frais
