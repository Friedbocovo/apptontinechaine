# Guide d'installation — TontineChain

## Prérequis

- Node.js >= 18
- MongoDB Atlas (ou local)
- MetaMask (pour les tests blockchain)
- Compte Cloudinary
- Compte Africa's Talking (sandbox disponible)

## Installation

### 1. Cloner le projet

```bash
git clone https://github.com/your-org/tontinechain.git
cd tontinechain
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Remplir les variables dans .env
npm install
npm run dev
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api
# VITE_CONTRACT_ADDRESS=<adresse du contrat déployé>
npm install
npm run dev
```

### 4. Admin

```bash
cd admin
cp .env.example .env
npm install
npm run dev
```

### 5. Blockchain

```bash
cd blockchain
cp .env.example .env
npm install
npx hardhat compile
npx hardhat test
npx hardhat run scripts/deploy.ts --network mumbai
```

## Variables d'environnement Backend

| Variable | Description |
|----------|-------------|
| `PORT` | Port du serveur (défaut: 5000) |
| `MONGODB_URI` | URI MongoDB Atlas |
| `JWT_SECRET` | Secret JWT access token |
| `JWT_REFRESH_SECRET` | Secret JWT refresh token |
| `CRYPTO_SECRET_KEY` | Clé AES-256 (32 caractères) |
| `CLOUDINARY_CLOUD_NAME` | Nom cloud Cloudinary |
| `CLOUDINARY_API_KEY` | Clé API Cloudinary |
| `CLOUDINARY_API_SECRET` | Secret API Cloudinary |
| `AT_API_KEY` | Clé API Africa's Talking |
| `AT_USERNAME` | Username Africa's Talking |
| `AT_ENV` | `sandbox` ou `production` |
| `CONTRACT_ADDRESS` | Adresse du smart contract |
| `POLYGON_RPC_URL` | URL RPC Polygon |
| `PLATFORM_WALLET` | Adresse wallet plateforme |
| `FRONTEND_URL` | URL du frontend |
| `ADMIN_URL` | URL de l'admin |

## Tests

```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test -- --run

# Smart contract
cd blockchain && npx hardhat test
```
