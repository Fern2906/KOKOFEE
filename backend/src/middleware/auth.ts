import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from '../utils/http-error';

export interface JwtPayload {
  userId: string;
  role: 'admin' | 'user';
}

// Extiende el tipo de Request para que req.user esté disponible
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
}

/**
 * Lee el JWT si existe y lo adjunta a req.user.
 * No falla si no hay token — solo deja req.user undefined.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) return next();

  try {
    req.user = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch {
    // token inválido o expirado — se trata como anónimo
  }
  next();
}

/**
 * Requiere que el usuario esté autenticado (cualquier rol).
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, 'Debes iniciar sesión para continuar'));
  next();
}

/**
 * Requiere que el usuario sea administrador.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) return next(new HttpError(401, 'Debes iniciar sesión para continuar'));
  if (req.user.role !== 'admin') return next(new HttpError(403, 'No tienes permiso para esta acción'));
  next();
}
