// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TontineChain is ReentrancyGuard, Pausable, Ownable {

    // ============ ENUMS ============
    enum FrequenceType { HEBDOMADAIRE, MENSUEL }
    enum SanctionType { AVERTISSEMENT, AUGMENTATION, SUPPRESSION }
    enum StatutMembre { ACTIF, EXCLU, EN_RETARD, AVERTI }
    enum StatutTontine { EN_ATTENTE, ACTIF, TERMINE, DISSOUS }

    // ============ STRUCTS ============
    struct ReglePenalite {
        uint256 delaiJours;
        SanctionType sanction;
        uint256 montantAugmentation;
    }

    struct Membre {
        address wallet;
        string nom;
        string telephone;
        uint256 ordre;
        StatutMembre statut;
        bool aRecu;
        uint256 totalCotise;
        uint256 nombrePenalites;
        uint256 dateAdhesion;
        uint256 dette;
    }

    struct Tontine {
        uint256 id;
        string nom;
        address organisateur;
        bool organisateurParticipe;
        uint256 montantCotisation;
        FrequenceType frequence;
        uint256 nombreMaxMembres;
        uint256 dateDebut;
        bool ordreAleatoire;
        StatutTontine statut;
        uint256 tourActuel;
        uint256 cagnotte;
        uint256 prochaineLiberationTimestamp;
        uint256 nombreMembres;
        ReglePenalite[] regles;
        uint256 totalCommissionDTC;
        uint256 totalCommissionOrga;
        bool dissolutionDemandee;
    }

    // ============ STATE ============
    uint256 public tontineCount;
    address public superAdmin;
    address public officialContact;
    address public platformWallet;

    uint256 public constant FRAIS_CREATION = 0.001 ether;
    uint256 public constant FRAIS_DTC_HEBDO_BPS = 100;   // 1%
    uint256 public constant FRAIS_ORGA_HEBDO_BPS = 100;  // 1%
    uint256 public constant FRAIS_MOMO_BPS = 150;        // 1.5%
    uint256 public constant FRAIS_GAS_BPS = 50;          // 0.5%
    uint256 public constant BPS_BASE = 10000;

    mapping(uint256 => Tontine) public tontines;
    mapping(uint256 => mapping(address => Membre)) public membres;
    mapping(uint256 => address[]) public ordresMembres;
    mapping(address => bool) public blacklisted;
    mapping(address => uint256) public dettes;
    mapping(uint256 => string) public codesInvitation;
    mapping(string => uint256) public codeToTontineId;

    // ============ EVENTS ============
    event TontineCreee(uint256 indexed id, string nom, address indexed organisateur);
    event MembreRejoint(uint256 indexed tontineId, address indexed membre);
    event CotisationPayee(uint256 indexed tontineId, uint256 tour, address indexed membre, uint256 montant);
    event CagnotteLibeeree(uint256 indexed tontineId, uint256 tour, address indexed beneficiaire, uint256 montant);
    event PenaliteAppliquee(uint256 indexed tontineId, address indexed membre, uint256 montant, string sanctionType);
    event MembreExclu(uint256 indexed tontineId, address indexed membre);
    event DetteEnregistree(uint256 indexed tontineId, address indexed membre, uint256 montant);
    event TontineDissoute(uint256 indexed tontineId, string raison);
    event BlacklistLevee(address indexed membre);
    event OfficialContactMisAJour(address indexed newContact);

    // ============ MODIFIERS ============
    modifier onlySuperAdmin() {
        require(msg.sender == superAdmin, "Seul le super admin");
        _;
    }

    modifier onlyOrganizer(uint256 _id) {
        require(tontines[_id].organisateur == msg.sender, "Seul l'organisateur");
        _;
    }

    modifier onlyMember(uint256 _id) {
        require(membres[_id][msg.sender].wallet != address(0), "Non membre");
        _;
    }

    modifier tontineExists(uint256 _id) {
        require(_id > 0 && _id <= tontineCount, "Tontine inexistante");
        _;
    }

    modifier notBlacklisted() {
        require(!blacklisted[msg.sender], "Compte blackliste");
        _;
    }

    // ============ CONSTRUCTOR ============
    constructor(address _platformWallet) Ownable(msg.sender) {
        superAdmin = msg.sender;
        platformWallet = _platformWallet;
    }

    // ============ CREATE TONTINE ============
    function createTontine(
        string memory _nom,
        uint256 _montantCotisation,
        FrequenceType _frequence,
        uint256 _maxMembres,
        uint256 _dateDebut,
        bool _estAleatoire,
        bool _organisateurParticipe,
        ReglePenalite[] memory _regles,
        string memory _codeInvitation
    ) external payable whenNotPaused notBlacklisted returns (uint256) {
        require(msg.value >= FRAIS_CREATION, "Frais creation insuffisants");
        require(_maxMembres >= 2 && _maxMembres <= 50, "Entre 2 et 50 membres");
        require(_montantCotisation > 0, "Montant invalide");
        require(codeToTontineId[_codeInvitation] == 0, "Code deja utilise");

        tontineCount++;
        uint256 id = tontineCount;

        Tontine storage t = tontines[id];
        t.id = id;
        t.nom = _nom;
        t.organisateur = msg.sender;
        t.organisateurParticipe = _organisateurParticipe;
        t.montantCotisation = _montantCotisation;
        t.frequence = _frequence;
        t.nombreMaxMembres = _maxMembres;
        t.dateDebut = _dateDebut;
        t.ordreAleatoire = _estAleatoire;
        t.statut = StatutTontine.EN_ATTENTE;
        t.tourActuel = 0;
        t.cagnotte = 0;

        for (uint i = 0; i < _regles.length; i++) {
            t.regles.push(_regles[i]);
        }

        codesInvitation[id] = _codeInvitation;
        codeToTontineId[_codeInvitation] = id;

        // Frais de création vers platform wallet
        payable(platformWallet).transfer(msg.value);

        if (_organisateurParticipe) {
            _addMember(id, msg.sender, "", "", ordresMembres[id].length);
        }

        emit TontineCreee(id, _nom, msg.sender);
        return id;
    }

    // ============ JOIN TONTINE ============
    function joinTontineByCode(
        string memory _code,
        string memory _nom,
        string memory _telephone
    ) external whenNotPaused notBlacklisted {
        uint256 id = codeToTontineId[_code];
        require(id != 0, "Code invalide");
        Tontine storage t = tontines[id];
        require(t.statut == StatutTontine.EN_ATTENTE, "Tontine non ouverte");
        require(t.nombreMembres < t.nombreMaxMembres, "Tontine pleine");
        require(membres[id][msg.sender].wallet == address(0), "Deja membre");

        _addMember(id, msg.sender, _nom, _telephone, ordresMembres[id].length);
        emit MembreRejoint(id, msg.sender);
    }

    function _addMember(uint256 _id, address _wallet, string memory _nom, string memory _tel, uint256 _ordre) internal {
        membres[_id][_wallet] = Membre({
            wallet: _wallet,
            nom: _nom,
            telephone: _tel,
            ordre: _ordre,
            statut: StatutMembre.ACTIF,
            aRecu: false,
            totalCotise: 0,
            nombrePenalites: 0,
            dateAdhesion: block.timestamp,
            dette: 0
        });
        ordresMembres[_id].push(_wallet);
        tontines[_id].nombreMembres++;
    }

    // ============ PAY CONTRIBUTION ============
    function payContribution(uint256 _tontineId, string memory _motif)
        external payable whenNotPaused nonReentrant onlyMember(_tontineId) tontineExists(_tontineId)
    {
        Tontine storage t = tontines[_tontineId];
        require(t.statut == StatutTontine.ACTIF, "Tontine non active");
        Membre storage m = membres[_tontineId][msg.sender];
        require(m.statut != StatutMembre.EXCLU, "Membre exclu");
        require(msg.value >= t.montantCotisation, "Montant insuffisant");

        m.totalCotise += msg.value;
        t.cagnotte += msg.value;
        m.statut = StatutMembre.ACTIF;

        emit CotisationPayee(_tontineId, t.tourActuel, msg.sender, msg.value);
    }

    // ============ RELEASE POT ============
    function releasePot(uint256 _tontineId) external nonReentrant tontineExists(_tontineId) {
        Tontine storage t = tontines[_tontineId];
        require(t.statut == StatutTontine.ACTIF, "Tontine non active");
        require(block.timestamp >= t.prochaineLiberationTimestamp, "Pas encore le moment");

        address beneficiaire = ordresMembres[_tontineId][t.tourActuel];
        Membre storage m = membres[_tontineId][beneficiaire];
        require(!m.aRecu, "Deja recu");

        uint256 cagnotte = t.cagnotte;
        uint256 montantBenef;
        uint256 commDTC;
        uint256 commOrga;

        if (t.frequence == FrequenceType.HEBDOMADAIRE) {
            commDTC = (cagnotte * FRAIS_DTC_HEBDO_BPS) / BPS_BASE;
            commOrga = (cagnotte * FRAIS_ORGA_HEBDO_BPS) / BPS_BASE;
            montantBenef = cagnotte - commDTC - commOrga - (cagnotte * FRAIS_MOMO_BPS / BPS_BASE) - (cagnotte * FRAIS_GAS_BPS / BPS_BASE);
        } else {
            // Mensuel: règle N-1
            uint256 N = t.nombreMembres;
            uint256 cotJour = t.montantCotisation / N;
            uint256 revenu1Jour = cotJour * N;
            commDTC = (revenu1Jour * 4500) / BPS_BASE;  // 45%
            commOrga = (revenu1Jour * 5500) / BPS_BASE; // 55%
            montantBenef = cagnotte - commDTC - commOrga;
        }

        m.aRecu = true;
        t.cagnotte = 0;
        t.tourActuel++;
        t.totalCommissionDTC += commDTC;
        t.totalCommissionOrga += commOrga;

        // Avancer la prochaine libération
        if (t.frequence == FrequenceType.HEBDOMADAIRE) {
            t.prochaineLiberationTimestamp += 7 days;
        } else {
            t.prochaineLiberationTimestamp += 30 days;
        }

        if (t.tourActuel >= t.nombreMembres) {
            t.statut = StatutTontine.TERMINE;
        }

        payable(beneficiaire).transfer(montantBenef);
        if (commDTC > 0) payable(platformWallet).transfer(commDTC);
        if (commOrga > 0) payable(t.organisateur).transfer(commOrga);

        emit CagnotteLibeeree(_tontineId, t.tourActuel - 1, beneficiaire, montantBenef);
    }

    // ============ CHECK LATE PAYMENTS ============
    function checkLatePayments(uint256 _tontineId, address[] memory _retardataires)
        external onlyOrganizer(_tontineId) tontineExists(_tontineId)
    {
        Tontine storage t = tontines[_tontineId];
        for (uint i = 0; i < _retardataires.length; i++) {
            address addr = _retardataires[i];
            Membre storage m = membres[_tontineId][addr];
            if (m.wallet == address(0)) continue;
            m.nombrePenalites++;
            _applyPenalty(_tontineId, addr, m.nombrePenalites, t.regles);
        }
    }

    function _applyPenalty(uint256 _id, address _addr, uint256 _nbPenalites, ReglePenalite[] storage _regles) internal {
        for (uint i = 0; i < _regles.length; i++) {
            if (_nbPenalites >= _regles[i].delaiJours) {
                if (_regles[i].sanction == SanctionType.SUPPRESSION) {
                    membres[_id][_addr].statut = StatutMembre.EXCLU;
                    uint256 dette = tontines[_id].montantCotisation;
                    membres[_id][_addr].dette += dette;
                    dettes[_addr] += dette;
                    blacklisted[_addr] = true;
                    emit MembreExclu(_id, _addr);
                    emit DetteEnregistree(_id, _addr, dette);
                } else if (_regles[i].sanction == SanctionType.AVERTISSEMENT) {
                    membres[_id][_addr].statut = StatutMembre.AVERTI;
                    emit PenaliteAppliquee(_id, _addr, 0, "AVERTISSEMENT");
                } else if (_regles[i].sanction == SanctionType.AUGMENTATION) {
                    emit PenaliteAppliquee(_id, _addr, _regles[i].montantAugmentation, "AUGMENTATION");
                }
                break;
            }
        }
    }

    // ============ SET BENEFICIARY ORDER ============
    function setBeneficiaryOrder(uint256 _tontineId, address[] memory _ordre)
        external onlyOrganizer(_tontineId) tontineExists(_tontineId)
    {
        Tontine storage t = tontines[_tontineId];
        require(t.statut == StatutTontine.EN_ATTENTE, "Tontine deja active");
        require(_ordre.length == t.nombreMembres, "Ordre incomplet");
        for (uint i = 0; i < _ordre.length; i++) {
            require(membres[_tontineId][_ordre[i]].wallet != address(0), "Membre inconnu");
            membres[_tontineId][_ordre[i]].ordre = i;
            ordresMembres[_tontineId][i] = _ordre[i];
        }
    }

    // ============ START TONTINE ============
    function startTontine(uint256 _tontineId) external onlyOrganizer(_tontineId) tontineExists(_tontineId) {
        Tontine storage t = tontines[_tontineId];
        require(t.statut == StatutTontine.EN_ATTENTE, "Deja active");
        require(t.nombreMembres >= 2, "Pas assez de membres");
        t.statut = StatutTontine.ACTIF;
        t.prochaineLiberationTimestamp = t.frequence == FrequenceType.HEBDOMADAIRE
            ? block.timestamp + 7 days
            : block.timestamp + 30 days;
    }

    // ============ DISSOLVE ============
    function dissoudre(uint256 _tontineId, string memory _raison)
        external nonReentrant onlyOrganizer(_tontineId) tontineExists(_tontineId)
    {
        Tontine storage t = tontines[_tontineId];
        require(t.statut == StatutTontine.ACTIF || t.statut == StatutTontine.EN_ATTENTE, "Non dissolvable");
        t.statut = StatutTontine.DISSOUS;
        t.dissolutionDemandee = true;

        // Rembourser la cagnotte proportionnellement
        if (t.cagnotte > 0 && t.nombreMembres > 0) {
            uint256 partChacun = t.cagnotte / t.nombreMembres;
            for (uint i = 0; i < ordresMembres[_tontineId].length; i++) {
                address addr = ordresMembres[_tontineId][i];
                if (membres[_tontineId][addr].statut != StatutMembre.EXCLU) {
                    payable(addr).transfer(partChacun);
                }
            }
            t.cagnotte = 0;
        }
        emit TontineDissoute(_tontineId, _raison);
    }

    // ============ REPAY DEBT ============
    function repayDebt() external payable nonReentrant {
        require(blacklisted[msg.sender], "Non blackliste");
        require(msg.value >= dettes[msg.sender], "Montant insuffisant");
        dettes[msg.sender] = 0;
        blacklisted[msg.sender] = false;
        payable(platformWallet).transfer(msg.value);
        emit BlacklistLevee(msg.sender);
    }

    // ============ ADMIN ============
    function setOfficialContact(address _contact) external onlySuperAdmin {
        officialContact = _contact;
        emit OfficialContactMisAJour(_contact);
    }

    function pause() external onlySuperAdmin { _pause(); }
    function unpause() external onlySuperAdmin { _unpause(); }

    // ============ VIEW FUNCTIONS ============
    function getTontinePreview(string memory _code) external view returns (
        uint256 id, string memory nom, uint256 montant, FrequenceType frequence,
        uint256 maxMembres, uint256 nombreMembres, StatutTontine statut
    ) {
        uint256 _id = codeToTontineId[_code];
        require(_id != 0, "Code invalide");
        Tontine storage t = tontines[_id];
        return (t.id, t.nom, t.montantCotisation, t.frequence, t.nombreMaxMembres, t.nombreMembres, t.statut);
    }

    function getMembre(uint256 _tontineId, address _addr) external view returns (Membre memory) {
        return membres[_tontineId][_addr];
    }

    function getOrdresMembres(uint256 _tontineId) external view returns (address[] memory) {
        return ordresMembres[_tontineId];
    }

    function getRegles(uint256 _tontineId) external view returns (ReglePenalite[] memory) {
        return tontines[_tontineId].regles;
    }

    receive() external payable {}
}
