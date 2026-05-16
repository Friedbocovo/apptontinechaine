import { Router, Request, Response } from 'express';
import * as authService from './auth.service';
import { verifyToken, AuthRequest } from './auth.middleware';
import rateLimit from 'express-rate-limit';
import { RATE_LIMIT_AUTH_MAX, RATE_LIMIT_AUTH_WINDOW_MS, RATE_LIMIT_LOGIN_MAX, RATE_LIMIT_LOGIN_WINDOW_MS } from '../config/constants';

const router = Router();

const authLimiter = rateLimit({ windowMs: RATE_LIMIT_AUTH_WINDOW_MS, max: RATE_LIMIT_AUTH_MAX, message: 'Trop de requêtes auth' });
const loginLimiter = rateLimit({ windowMs: RATE_LIMIT_LOGIN_WINDOW_MS, max: RATE_LIMIT_LOGIN_MAX, message: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' });

// POST /api/auth/envoyer-code
router.post('/envoyer-code', authLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone } = req.body;
    if (!telephone) return res.status(400).json({ message: 'Numéro de téléphone requis' });
    await authService.envoyerCode(telephone);
    res.json({ message: 'Code envoyé' });
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/auth/verifier-code
router.post('/verifier-code', authLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone, code } = req.body;
    if (!telephone || !code) return res.status(400).json({ message: 'Données manquantes' });
    const ok = await authService.verifierCode(telephone, code);
    if (!ok) return res.status(400).json({ message: 'Code incorrect' });
    res.json({ message: 'Code vérifié', verified: true });
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/auth/inscription
router.post('/inscription', authLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone, nom, prenom, ville, pin, role, email } = req.body;
    if (!telephone || !nom || !prenom || !ville || !pin || !role) {
      return res.status(400).json({ message: 'Données manquantes' });
    }
    const result = await authService.inscription({ telephone, nom, prenom, ville, pin, role, email });
    res.status(201).json(result);
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/auth/connexion
router.post('/connexion', loginLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone, pin } = req.body;
    if (!telephone || !pin) return res.status(400).json({ message: 'Données manquantes' });
    const result = await authService.connexion(telephone, pin);
    res.json(result);
  } catch (e: any) {
    res.status(401).json({ message: e.message });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: 'Refresh token manquant' });
    const result = await authService.refreshTokens(refreshToken);
    res.json(result);
  } catch (e: any) {
    res.status(401).json({ message: e.message });
  }
});

// POST /api/auth/deconnexion
router.post('/deconnexion', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { refreshToken } = req.body;
    await authService.deconnexion(req.user!.id, refreshToken);
    res.json({ message: 'Déconnecté' });
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// GET /api/auth/moi
router.get('/moi', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await authService.getProfile(req.user!.id);
    res.json(user);
  } catch (e: any) {
    res.status(404).json({ message: e.message });
  }
});

// POST /api/auth/pin-oublie/envoyer-code
router.post('/pin-oublie/envoyer-code', authLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone } = req.body;
    if (!telephone) return res.status(400).json({ message: 'Numéro requis' });
    await authService.pinOublieEnvoyerCode(telephone);
    res.json({ message: 'Code de réinitialisation envoyé' });
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/auth/pin-oublie/verifier-code
router.post('/pin-oublie/verifier-code', authLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone, code } = req.body;
    if (!telephone || !code) return res.status(400).json({ message: 'Données manquantes' });
    const ok = await authService.pinOublieVerifierCode(telephone, code);
    if (!ok) return res.status(400).json({ message: 'Code incorrect' });
    res.json({ message: 'Code vérifié', verified: true });
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/auth/pin-oublie/nouveau-pin
router.post('/pin-oublie/nouveau-pin', authLimiter, async (req: Request, res: Response) => {
  try {
    const { telephone, code, nouveauPin } = req.body;
    if (!telephone || !code || !nouveauPin) return res.status(400).json({ message: 'Données manquantes' });
    await authService.pinOublieNouveauPin(telephone, code, nouveauPin);
    res.json({ message: 'PIN mis à jour' });
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

export default router;
