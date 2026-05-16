import { Router, Response } from 'express';
import { verifyToken, requireAdmin, AuthRequest } from '../auth/auth.middleware';
import Config from './config.model';
import { ethers } from 'ethers';

const router = Router();

// GET /api/config/numero-officiel
router.get('/numero-officiel', verifyToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const config = await Config.findOne({ cle: 'numero_officiel' });
    res.json({ numeroOfficiel: config?.valeur || null });
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

// PUT /api/config/numero-officiel
router.put('/numero-officiel', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { numero } = req.body;
    if (!numero) return res.status(400).json({ message: 'Numéro requis' });
    await Config.findOneAndUpdate(
      { cle: 'numero_officiel' },
      { cle: 'numero_officiel', valeur: numero, description: 'Numéro officiel SMS' },
      { upsert: true }
    );
    // TODO: appeler setOfficialContact() sur le smart contract via ethers.js
    res.json({ message: 'Numéro officiel mis à jour', numero });
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/config/frais
router.get('/frais', verifyToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const frais = await Config.find({ cle: { $in: ['frais_creation', 'frais_dtc', 'frais_orga'] } });
    const result: Record<string, string> = {};
    frais.forEach(f => { result[f.cle] = f.valeur; });
    res.json(result);
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

// PUT /api/config/frais
router.put('/frais', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { fraisCreation, fraisDtc, fraisOrga } = req.body;
    const updates = [
      { cle: 'frais_creation', valeur: String(fraisCreation) },
      { cle: 'frais_dtc', valeur: String(fraisDtc) },
      { cle: 'frais_orga', valeur: String(fraisOrga) },
    ].filter(u => u.valeur !== 'undefined');
    await Promise.all(updates.map(u =>
      Config.findOneAndUpdate({ cle: u.cle }, u, { upsert: true })
    ));
    res.json({ message: 'Frais mis à jour' });
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

export default router;
