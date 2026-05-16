import { Router, Response } from 'express';
import * as paiementService from './paiement.service';
import { verifyToken, AuthRequest } from '../auth/auth.middleware';

const router = Router();

// POST /api/paiements/initier
router.post('/initier', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { tontineId, methode } = req.body;
    if (!tontineId || !methode) return res.status(400).json({ message: 'Données manquantes' });
    const result = await paiementService.initierPaiement(req.user!.id, tontineId, methode);
    res.status(201).json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// POST /api/paiements/confirmer (webhook)
router.post('/confirmer', async (req: any, res: Response) => {
  try {
    const { referenceTransaction, txHash } = req.body;
    if (!referenceTransaction) return res.status(400).json({ message: 'Référence manquante' });
    const paiement = await paiementService.confirmerPaiement(referenceTransaction, txHash);
    res.json(paiement);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// GET /api/paiements/tontine/:id
router.get('/tontine/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const paiements = await paiementService.getPaiementsTontine(req.params.id, req.user!.id);
    res.json(paiements);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// GET /api/paiements/historique
router.get('/historique', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const paiements = await paiementService.getHistoriquePaiements(req.user!.id);
    res.json(paiements);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// POST /api/paiements/motif-retard
router.post('/motif-retard', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { paiementId, motif } = req.body;
    if (!paiementId || !motif) return res.status(400).json({ message: 'Données manquantes' });
    const result = await paiementService.soumettreMotifRetard(paiementId, req.user!.id, motif);
    res.json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// POST /api/paiements/rembourser-dette
router.post('/rembourser-dette', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { montant } = req.body;
    if (!montant) return res.status(400).json({ message: 'Montant requis' });
    const result = await paiementService.rembourserDette(req.user!.id, montant);
    res.json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

export default router;
