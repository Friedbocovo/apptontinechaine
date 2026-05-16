import { Router, Response } from 'express';
import * as tontineService from './tontine.service';
import { verifyToken, requireOrganisateur, AuthRequest } from '../auth/auth.middleware';

const router = Router();

// POST /api/tontines
router.post('/', verifyToken, requireOrganisateur, async (req: AuthRequest, res: Response) => {
  try {
    const result = await tontineService.creerTontine(req.user!.id, req.body);
    res.status(201).json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// GET /api/tontines
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const tontines = await tontineService.getMesTontines(req.user!.id);
    res.json(tontines);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// GET /api/tontines/apercu/:code
router.get('/apercu/:code', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const apercu = await tontineService.getApercuTontine(req.params.code);
    res.json(apercu);
  } catch (e: any) { res.status(404).json({ message: e.message }); }
});

// POST /api/tontines/rejoindre
router.post('/rejoindre', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: 'Code requis' });
    const tontine = await tontineService.rejoindre(req.user!.id, code);
    res.json(tontine);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// GET /api/tontines/:id
router.get('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const tontine = await tontineService.getTontineDetails(req.params.id, req.user!.id);
    res.json(tontine);
  } catch (e: any) { res.status(404).json({ message: e.message }); }
});

// PUT /api/tontines/:id/ordre
router.put('/:id/ordre', verifyToken, requireOrganisateur, async (req: AuthRequest, res: Response) => {
  try {
    const { ordre } = req.body;
    if (!ordre) return res.status(400).json({ message: 'Ordre requis' });
    const tontine = await tontineService.definirOrdre(req.params.id, req.user!.id, ordre);
    res.json(tontine);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// POST /api/tontines/:id/inviter
router.post('/:id/inviter', verifyToken, requireOrganisateur, async (req: AuthRequest, res: Response) => {
  try {
    const { telephones } = req.body;
    if (!telephones?.length) return res.status(400).json({ message: 'Téléphones requis' });
    const result = await tontineService.inviterParSms(req.params.id, req.user!.id, telephones);
    res.json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// POST /api/tontines/:id/dissoudre
router.post('/:id/dissoudre', verifyToken, requireOrganisateur, async (req: AuthRequest, res: Response) => {
  try {
    const { raison } = req.body;
    const result = await tontineService.dissoudre(req.params.id, req.user!.id, raison || 'Dissolution demandée');
    res.json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

export default router;
