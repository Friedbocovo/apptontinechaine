# Blockchain Documentation - TontineChain

## Smart Contract
- Network: Polygon Mainnet (chainId: 137)
- Solidity: 0.8.19
- OpenZeppelin: ReentrancyGuard, Pausable, Ownable

## Deployment
npx hardhat run scripts/deploy.ts --network polygon

## Contract Address
Set CONTRACT_ADDRESS in .env after deployment.

## Key Functions

### createTontine(nom, montantCotisation, frequence, maxMembres, dateDebut, estAleatoire, organisateurParticipe, regles, codeInvitation)
- payable: 0.001 ETH (frais creation)
- Returns: tontineId

### joinTontineByCode(code, nom, telephone)
- Joins a tontine by invitation code

### payContribution(tontineId, motif)
- payable: montantCotisation
- Emits: CotisationPayee

### releasePot(tontineId)
- Releases pot to next beneficiary
- Hebdo: 96% beneficiary, 1% DTC, 1% orga, 1.5% MoMo, 0.5% gas
- Mensuel: N-1 rule, 45% DTC, 55% orga of 1-day revenue

### dissoudre(tontineId, raison)
- Dissolves tontine and refunds members

### repayDebt()
- payable: dette amount
- Removes from blacklist

### setOfficialContact(address)
- onlySuperAdmin

## Events
- TontineCreee(id, nom, organisateur)
- MembreRejoint(tontineId, membre)
- CotisationPayee(tontineId, tour, membre, montant)
- CagnotteLibeeree(tontineId, tour, beneficiaire, montant)
- PenaliteAppliquee(tontineId, membre, montant, sanctionType)
- MembreExclu(tontineId, membre)
- DetteEnregistree(tontineId, membre, montant)
- TontineDissoute(tontineId, raison)
- BlacklistLevee(membre)

## Gas Estimates
- createTontine: ~300,000 gas
- joinTontineByCode: ~150,000 gas
- payContribution: ~80,000 gas
- releasePot: ~200,000 gas
- dissoudre: ~250,000 gas

## Security
- ReentrancyGuard on all transfer functions
- Pausable for emergency stop
- RBAC: onlyOrganizer, onlyMember, onlySuperAdmin, notBlacklisted
