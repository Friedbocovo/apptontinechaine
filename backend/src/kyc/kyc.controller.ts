import { Router, Response, NextFunction } from 'express';
import * as kycService from './kyc.service';
import { verifyToken, requireAdmin, AuthRequest } from '../auth/auth.middleware';
import { upload } from '../config/cloudinary';

const router = Router();

// POST /api/kyc/soumettre
router.post('/soumettre',
  verifyToken,
  (req: AuthRequest, res: Response, next: NextFunction) => {
    upload.fields([{ name: 'document', maxCount: 1 }, { name: 'selfie', maxCount: 1 }])(req, res, (err) => {
      if (err) {
        console.error('[KYC] Erreur multer:', err);
        return res.status(400).json({ message: err.message || 'Erreur lors du traitement des fichiers' });
      }
      next();
    });
  },
  async (req: AuthRequest, res: Response) => {
    try {
      const files = req.files as { [f: string]: Express.Multer.File[] };
      console.log('[KYC] Content-Type reçu:', req.headers['content-type']);
      console.log('[KYC] Files reçus:', JSON.stringify(Object.keys(files || {})));
      console.log('[KYC] Body reçu:', JSON.stringify(req.body));
      if (!files?.document?.[0] || !files?.selfie?.[0]) {
        return res.status(400).json({ message: 'Document et selfie requis' });
      }
      const { typeDocument } = req.body;
      if (!typeDocument) return res.status(400).json({ message: 'Type de document requis' });
      const result = await kycService.soumettreKyc(
        req.user!.id,
        files.document[0].buffer,
        files.selfie[0].buffer,
        typeDocument,
        files.document[0].mimetype,
        files.selfie[0].mimetype
      );
      res.json(result);
    } catch (e: any) {
      console.error('[KYC] Erreur soumission:', e);
      res.status(400).json({ message: e.message || 'Erreur lors de la soumission KYC' });
    }
  }
);

// POST /api/kyc/entreprise
router.post('/entreprise',
  verifyToken,
  upload.single('document'),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'Document RCCM requis' });
      const { rccm, ifu, typeEntreprise } = req.body;
      if (!rccm || !ifu || !typeEntreprise) return res.status(400).json({ message: 'Données manquantes' });
      const result = await kycService.soumettreEntreprise(
        req.user!.id, req.file.buffer, rccm, ifu, typeEntreprise, req.file.mimetype
      );
      res.json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  }
);

// GET /api/kyc/statut
router.get('/statut', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const result = await kycService.getStatutKyc(req.user!.id);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// PUT /api/kyc/photo-profil
router.put('/photo-profil',
  verifyToken,
  upload.single('photo'),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'Photo requise' });
      const result = await kycService.updatePhotoProfil(req.user!.id, req.file.buffer);
      res.json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  }
);

// GET /api/kyc/admin/liste
router.get('/admin/liste', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const result = await kycService.getListeKycEnAttente(page, limit);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/kyc/admin/valider
router.post('/admin/valider', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId requis' });
    const result = await kycService.validerKyc(userId, req.user!.id);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/kyc/admin/rejeter
router.post('/admin/rejeter', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, raison } = req.body;
    if (!userId || !raison) return res.status(400).json({ message: 'userId et raison requis' });
    const result = await kycService.rejeterKyc(userId, raison);
    res.json(result);
  } catch (e: any) {
    res.status(400).json({ message: e.message });
  }
});

// POST /api/kyc/admin/valider-entreprise
router.post('/admin/valider-entreprise', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId requis' });
    const User = (await import('../user/user.entity')).default;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    if (!user.entreprise) return res.status(400).json({ message: 'Pas de dossier entreprise' });
    user.entreprise.statut = 'valide';
    await user.save();
    res.json({ message: 'Entreprise validée' });
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// POST /api/kyc/admin/rejeter-entreprise
router.post('/admin/rejeter-entreprise', verifyToken, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, raison } = req.body;
    if (!userId || !raison) return res.status(400).json({ message: 'userId et raison requis' });
    const User = (await import('../user/user.entity')).default;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    if (!user.entreprise) return res.status(400).json({ message: 'Pas de dossier entreprise' });
    user.entreprise.statut = 'rejete';
    user.entreprise.raisonRejet = raison;
    await user.save();
    res.json({ message: 'Entreprise rejetée' });
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

export default router;
