import { Router, Response, Request } from 'express';
import * as adminService from './admin.service';
import { verifyToken, requireAdmin, AuthRequest } from '../auth/auth.middleware';

const router = Router();

// POST /api/admin/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Données manquantes' });
    const result = await adminService.loginAdmin(email, password);
    res.json(result);
  } catch (e: any) { res.status(401).json({ message: e.message }); }
});

// GET /api/admin/dashboard
router.get('/dashboard', verifyToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try { res.json(await adminService.getDashboardStats()); }
  catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/admin/utilisateurs
router.get('/utilisateurs', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const search = req.query.search as string;
    res.json(await adminService.getUtilisateurs(page, 20, search));
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/admin/utilisateurs/:id
router.get('/utilisateurs/:id', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try { res.json(await adminService.getUtilisateurDetail(req.params.id)); }
  catch (e: any) { res.status(404).json({ message: e.message }); }
});

// PUT /api/admin/utilisateurs/:id/suspendre
router.put('/utilisateurs/:id/suspendre', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try { await adminService.suspendreUtilisateur(req.params.id); res.json({ message: 'Suspendu' }); }
  catch (e: any) { res.status(400).json({ message: e.message }); }
});

// PUT /api/admin/utilisateurs/:id/activer
router.put('/utilisateurs/:id/activer', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try { await adminService.activerUtilisateur(req.params.id); res.json({ message: 'Activé' }); }
  catch (e: any) { res.status(400).json({ message: e.message }); }
});

// PUT /api/admin/utilisateurs/:id/blacklister
router.put('/utilisateurs/:id/blacklister', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { raison } = req.body;
    await adminService.blacklisterUtilisateur(req.params.id, raison || 'Décision administrative');
    res.json({ message: 'Blacklisté' });
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// GET /api/admin/tontines
router.get('/tontines', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    res.json(await adminService.getToutesLesTontines(page));
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/admin/incidents
router.get('/incidents', verifyToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try { res.json(await adminService.getIncidents()); }
  catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/admin/revenus
router.get('/revenus', verifyToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  try { res.json(await adminService.getRevenus()); }
  catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/admin/kyc/en-attente
router.get('/kyc/en-attente', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const { getListeKycEnAttente } = await import('../kyc/kyc.service');
    res.json(await getListeKycEnAttente(page));
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

// GET /api/admin/entreprises/en-attente
router.get('/entreprises/en-attente', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;
    const UserModel = (await import('../user/user.entity')).default;
    const { decrypt, decryptUrl } = await import('../config/encryption');
    const users = await UserModel
      .find({ 'entreprise.statut': 'en_attente' })
      .select('_id nomChiffre prenomChiffre telephoneChiffre entreprise createdAt')
      .skip(skip).limit(limit).sort({ createdAt: 1 });
    const total = await UserModel.countDocuments({ 'entreprise.statut': 'en_attente' });
    res.json({
      users: users.map(u => ({
        _id: u._id,
        nom: decrypt(u.nomChiffre),
        prenom: decrypt(u.prenomChiffre),
        telephone: decrypt(u.telephoneChiffre),
        entreprise: {
          statut: u.entreprise?.statut,
          typeEntreprise: u.entreprise?.typeEntreprise,
          nombreTentatives: u.entreprise?.nombreTentatives,
          raisonRejet: u.entreprise?.raisonRejet,
          documentRccmUrl: u.entreprise?.documentRccmUrl ? decryptUrl(u.entreprise.documentRccmUrl) : null,
        },
        createdAt: u.createdAt,
      })),
      total, page,
    });
  } catch (e: any) { res.status(500).json({ message: e.message }); }
});

export default router;
