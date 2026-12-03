/*
 * Glotelho Pay · Agent conversationnel IA
 * © 2025 Ruth Roushda YOUBI DJIPOUCHI. Tous droits réservés.
 * Extrait publié à titre de portfolio uniquement : toute copie, modification ou réutilisation est interdite sans autorisation écrite.
 */

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Étendre l'interface Request pour y ajouter user (utilisateur connecté)
export interface AuthenticatedEntity {
  id: number;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedEntity;
    }
  }
}

// Middleware d’authentification standard (exemple, tu peux adapter)
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers['authorization'];
    console.log('Authorization header:', authHeader);
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token manquant ou invalide' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthenticatedEntity;
    req.user = decoded;
    next();
  } catch (error: any) {
    return res.status(401).json({ message: error.message || 'Authentification échouée' });
  }
};

export const authorizeRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Utilisateur non authentifié' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Accès refusé : rôle non autorisé' });
    }

    next();
  };
};

// Étendre Request pour requêtes admin protégées
export interface AuthenticatedRequest extends Request {
  adminId?: number;
}

// Middleware de vérification du token admin
export const verifyAdminToken = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant ou invalide' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: number; role: string };

    if (decoded.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Accès réservé aux administrateurs' });
    }

    req.adminId = decoded.id;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Token invalide' });
  }
};
