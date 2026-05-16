// Application constants for TontineChain backend

export const JWT_ACCESS_EXPIRY = '15m';
export const JWT_REFRESH_EXPIRY = '7d';
export const MAX_DEVICES = 5;
export const OTP_EXPIRY_MINUTES = 10;
export const MAX_OTP_ATTEMPTS = 5;
export const MAX_PIN_ATTEMPTS = 5;
export const PIN_RESET_TOKEN_EXPIRY_MINUTES = 10;

// Rate limiting
export const RATE_LIMIT_GLOBAL_MAX = 100;
export const RATE_LIMIT_GLOBAL_WINDOW_MS = 15 * 60 * 1000; // 15 min
export const RATE_LIMIT_AUTH_MAX = 10;
export const RATE_LIMIT_AUTH_WINDOW_MS = 15 * 60 * 1000;
export const RATE_LIMIT_LOGIN_MAX = 5;
export const RATE_LIMIT_LOGIN_WINDOW_MS = 15 * 60 * 1000;

// Tontine fees
export const FRAIS_CREATION_TONTINE_FCFA = 500;
export const FRAIS_HEBDO_TOTAL_PERCENT = 4;
export const FRAIS_DTC_HEBDO_PERCENT = 1;
export const FRAIS_ORGA_HEBDO_PERCENT = 1;
export const FRAIS_MOMO_HEBDO_PERCENT = 1.5;
export const FRAIS_GAS_HEBDO_PERCENT = 0.5;

// Mensuel (règle N-1)
export const FRAIS_DTC_MENSUEL_PERCENT = 45;
export const FRAIS_ORGA_MENSUEL_PERCENT = 55;

// Reliability score
export const SCORE_FIABILITE_DEFAULT = 100;
export const SCORE_FIABILITE_PENALITE = 15;
export const SCORE_FIABILITE_MIN = 0;

// Tontine limits
export const TONTINE_MIN_MEMBRES = 2;
export const TONTINE_MAX_MEMBRES = 50;

// Invitation code prefix
export const CODE_INVITATION_PREFIX = 'TC-';
