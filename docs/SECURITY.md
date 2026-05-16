# Modèle de sécurité — TontineChain

## Chiffrement des données

### Données chiffrées (AES-256)
- Nom, prénom, téléphone, email, ville des utilisateurs
- URLs Cloudinary (documents KYC, selfies)
- Numéros RCCM et IFU des entreprises
- Contacts des autorités (SMS, email)

### Données hachées (SHA-256)
- Numéro de téléphone (index de recherche `telephoneHash`)

### Données en clair
- Rôle, statut, score de fiabilité
- Métadonnées non sensibles

## Authentification

### JWT
- Access token : 15 minutes, signé avec `JWT_SECRET`
- Refresh token : 7 jours, signé avec `JWT_REFRESH_SECRET`
- Rotation : chaque refresh invalide l'ancien token
- Max 5 appareils simultanés par utilisateur

### PIN
- Haché avec bcrypt (salt rounds: 12)
- Jamais stocké en clair

## Rate Limiting

| Endpoint | Limite |
|----------|--------|
| Global | 100 req/15min |
| Auth | 10 req/15min |
| Login | 5 tentatives/15min |

## Headers de sécurité (Helmet)

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security`
- `Content-Security-Policy`

## Smart Contract

### Protections
- `ReentrancyGuard` sur toutes les fonctions de transfert
- `Pausable` pour arrêt d'urgence
- RBAC : `onlyOrganizer`, `onlyMember`, `onlySuperAdmin`
- `notBlacklisted` modifier

### Modèle de menaces

| Menace | Mitigation |
|--------|-----------|
| Reentrancy | ReentrancyGuard |
| Overflow | Solidity 0.8+ (built-in) |
| Accès non autorisé | Modifiers RBAC |
| Manipulation des fonds | Smart contract immutable |
| Injection NoSQL | Mongoose ODM + validation |
| XSS | Helmet CSP |
| CSRF | Tokens JWT (pas de cookies) |
| Brute force PIN | Rate limiting + bcrypt |

## CORS

Origines autorisées uniquement :
- `FRONTEND_URL` (tontinechain.vercel.app)
- `ADMIN_URL` (admin.tontinechain.vercel.app)
