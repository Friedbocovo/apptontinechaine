import { Router, Response } from 'express';
import * as notifService from './notification.service';
import { verifyToken, AuthRequest } from '../auth/auth.middleware';

const router = Router();

// GET /api/notifications
router.get('/', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const result = await notifService.getNotifications(req.user!.id, page);
    res.json(result);
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// PUT /api/notifications/:id/lue
router.put('/:id/lue', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await notifService.marquerLue(req.params.id, req.user!.id);
    res.json({ message: 'Notification marquée comme lue' });
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// PUT /api/notifications/tout-lire
router.put('/tout-lire', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await notifService.marquerToutesLues(req.user!.id);
    res.json({ message: 'Toutes les notifications marquées comme lues' });
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

// DELETE /api/notifications/:id
router.delete('/:id', verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await notifService.supprimerNotification(req.params.id, req.user!.id);
    res.json({ message: 'Notification supprimée' });
  } catch (e: any) { res.status(400).json({ message: e.message }); }
});

export default router;
