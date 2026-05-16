import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from './jwt.strategy';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token manquant ou invalide' });
    return;
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: 'Token expire ou invalide' });
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Non authentifie' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Acces refuse' });
      return;
    }
    next();
  };
};

export const requireAdmin = requireRole('superadmin');
export const requireOrganisateur = requireRole('organisateur', 'superadmin');
export const requireMembre = requireRole('membre', 'organisateur', 'superadmin');
